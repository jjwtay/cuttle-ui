/** One section of an accordion, which also works by itself. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

const base = `
  :host { display: block; }
  [part="base"] { color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
  [part="trigger"] {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="trigger"]:disabled { cursor: default; }
  [part="trigger"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [part="title"] { flex: 1 1 auto; min-width: 0; }
  [part="arrow"] {
    flex: none;
    width: 1.25em;
    height: 1.25em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    transition: rotate var(--cuttle-duration-normal) var(--cuttle-easing);
  }
  [data-open] [part="arrow"] { rotate: 180deg; }
  /* A row can grow from nothing to the height of its content, which a height cannot. */
  [part="panel"] {
    display: grid;
    grid-template-rows: 0fr;
    visibility: hidden;
    transition: grid-template-rows var(--cuttle-duration-normal) var(--cuttle-easing),
      visibility var(--cuttle-duration-normal);
  }
  [data-open] [part="panel"] { grid-template-rows: 1fr; visibility: visible; }
  .clip { min-height: 0; overflow: hidden; }
  ::slotted(svg[slot="start"]) { flex: none; width: 1.25em; height: 1.25em; }
  @media (prefers-reduced-motion: reduce) { [part="arrow"], [part="panel"] { transition: none; } }
`;

/**
 * One section of an accordion.
 *
 * Slots: the content, `title`, and `start` for an icon before the title.
 * Events: `cuttle-open` and `cuttle-close`, when the reader opens or closes it.
 * Parts: `base`, `trigger`, `title`, `arrow`, `panel` and `content`.
 */
export class CuttleAccordionItem extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    level: { type: Number },
  };

  /** Whether its content is shown. */
  declare open: boolean;
  /** Whether the reader cannot open or close it. */
  declare disabled: boolean;
  /** The level of its heading on the page, from 1 to 6. Default: 3. */
  declare level: number;

  protected override readonly component = "accordion-item";
  protected override readonly componentStyles = {
    base,
    forcedColors: `
      [part="base"] { border-bottom: 1px solid CanvasText; }
      [part="trigger"]:disabled { color: GrayText; opacity: 1; }`,
  };

  constructor() {
    super();
    this.open = false;
    this.disabled = false;
    this.level = 3;
  }

  /** Puts the focus on its title. */
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>("button")?.focus(options);
  }

  protected override render(): unknown {
    return html`<div part="base" ?data-open=${this.open} ?data-disabled=${this.disabled}>
      <div role="heading" aria-level=${this.level}>
        <button
          part="trigger"
          id="trigger"
          type="button"
          aria-expanded=${String(this.open)}
          aria-controls="panel"
          ?disabled=${this.disabled}
          @click=${this.#toggle}
        >
          <slot name="start"></slot>
          <span part="title"><slot name="title"></slot></span>
          <svg part="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      </div>
      <div part="panel" id="panel" role="region" aria-labelledby="trigger">
        <div class="clip">
          <div part="content"><slot></slot></div>
        </div>
      </div>
    </div>`;
  }
  readonly #toggle = (): void => {
    this.open = !this.open;
    this.dispatchEvent(new CustomEvent(this.open ? "cuttle-open" : "cuttle-close"));
  };
}
