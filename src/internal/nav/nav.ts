/** The navigation: the pages of an app under each other, often in a drawer. */
import { SlotText } from "../slot-text.js";
import { icon } from "../icon.js";
import { CuttleElement } from "../element.js";
import { Row, rowBase, rowForcedColors } from "../list/row.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

/** A navigation. Slot: `<cuttle-nav-item>` and `<cuttle-nav-group>` elements. Part: `base`. */
export class CuttleNav extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = { label: {} };

  /** Its name for a screen reader, when a page has several. */
  declare label: string;

  protected override readonly component = "nav";
  protected override readonly componentStyles = {
    base: `:host { display: block; }
      [part="base"] { box-sizing: border-box; font-family: var(--cuttle-font-family); }`,
    forcedColors: "",
  };

  constructor() {
    super();
    this.label = "";
  }
  protected override render(): unknown {
    return html`<nav part="base" aria-label=${this.label || nothing}>
      <div role="list"><slot></slot></div>
    </nav>`;
  }
}

/**
 * One page in a navigation. Without `href` it is a button.
 *
 * Slots: the text, `description`, `start` for an icon and `end` for a badge.
 * Parts: `base`, `action`, `text`, `description` and `effects`.
 */
export class CuttleNavItem extends Row {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    current: { type: Boolean, reflect: true },
  };

  /** Whether it is the page that is shown. */
  declare current: boolean;

  protected override readonly component = "nav-item";
  protected override readonly componentStyles = { base: rowBase, forcedColors: rowForcedColors };
  protected override readonly chosenAs = "current";

  constructor() {
    super();
    this.current = false;
  }
  protected override get isButton(): boolean {
    return true;
  }
  protected override get isChosen(): boolean {
    return this.current;
  }
}

const groupBase = `
  :host { display: block; }
  [part="base"] { color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
  [part="label"] {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    overflow-wrap: anywhere;
  }
  button[part="label"] { cursor: pointer; -webkit-tap-highlight-color: transparent; }
  [part="label"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  .text { flex: 1 1 auto; min-width: 0; }
  [part="arrow"] {
    transition: rotate var(--cuttle-duration-fast) var(--cuttle-easing);
  }
  [data-open] [part="arrow"] { rotate: 180deg; }
  [part="items"][hidden] { display: none; }
  ::slotted(svg) { flex: none; width: 1.5em; height: 1.5em; }
  @media (prefers-reduced-motion: reduce) { [part="arrow"] { transition: none; } }
`;

/**
 * Pages in a navigation that belong together.
 *
 * Slots: the items, `label` for one with markup, `start` for an icon, and `arrow` for another one.
 * Events: `cuttle-open` and `cuttle-close`, when the reader opens or closes it.
 * Parts: `base`, `label`, `arrow` and `items`.
 */
export class CuttleNavGroup extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    collapsible: { type: Boolean },
    open: { type: Boolean, reflect: true },
  };

  /** Its heading. */
  declare label: string;
  /** Whether the reader can open and close it. Otherwise its items always show. */
  declare collapsible: boolean;
  /** Whether a collapsible one is open. */
  declare open: boolean;

  protected override readonly component = "nav-group";
  protected override readonly componentStyles = {
    base: groupBase,
    forcedColors: `button[part="label"] { color: LinkText; }`,
  };

  readonly #slotText = new SlotText(this, ["label"]);

  constructor() {
    super();
    this.label = "";
    this.collapsible = false;
    this.open = false;
    this.internals.role = "listitem";
  }

  protected override render(): unknown {
    const { collapsible, label, open } = this;
    const content = html`<slot name="start"></slot
      ><span class="text"
        ><slot name="label" @slotchange=${this.#slotText.changed}>${label}</slot></span
      >`;
    return html`<div part="base" ?data-collapsible=${collapsible} ?data-open=${collapsible && open}>
      ${
        collapsible
          ? html`<button
              part="label"
              type="button"
              aria-expanded=${String(open)}
              aria-controls="items"
              @click=${this.#toggle}
            >
              ${content} ${icon("arrow", "M6 9l6 6 6-6")}
            </button>`
          : html`<div part="label">${content}</div>`
      }
      <div
        part="items"
        id="items"
        role="list"
        aria-label=${this.#slotText.read("label", label)}
        ?hidden=${collapsible && !open}
      >
        <slot></slot>
      </div>
    </div>`;
  }
  readonly #toggle = (): void => {
    this.open = !this.open;
    this.dispatchEvent(new CustomEvent(this.open ? "cuttle-open" : "cuttle-close"));
  };
}
