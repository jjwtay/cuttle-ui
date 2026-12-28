/** A tab and what it shows. The tabs around them do everything but drawing. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

/** One tab in `<cuttle-tabs>`. Slots: the label, and `start` for an icon. Parts: `base`, `effects`. */
export class CuttleTab extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    disabled: { type: Boolean, reflect: true },
    selected: { state: true },
  };

  /** The value of its panel. */
  declare value: string;
  /** Whether it cannot be chosen. */
  declare disabled: boolean;
  /** Set by the tabs. */
  declare selected: boolean;

  protected override readonly component = "tab";
  protected override readonly componentStyles = {
    base: `
      :host { display: inline-flex; flex: none; outline: none; }
      [part="base"] {
        box-sizing: border-box;
        position: relative;
        display: inline-flex;
        flex: 1 1 auto;
        align-items: center;
        justify-content: center;
        color: var(--cuttle-color-on-surface-muted);
        font-family: var(--cuttle-font-family);
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
      }
      [data-disabled] { cursor: default; }
      :host(:focus-visible) [part="base"] {
        outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
        outline-offset: calc(-1 * var(--cuttle-focus-width));
      }
      [part="effects"] { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
      ::slotted(svg) { flex: none; width: 1.25em; height: 1.25em; }
    `,
    forcedColors: `
      [data-selected] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      [data-disabled] { color: GrayText; opacity: 1; }
      :host(:focus-visible) [part="base"] { outline: 2px solid ButtonText; outline-offset: -4px; }
      [part="effects"] { display: none; }
    `,
  };
  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.value = "";
    this.disabled = false;
    this.selected = false;
    this.#internals.role = "tab";
  }

  protected override render(): unknown {
    this.#internals.ariaSelected = String(this.selected);
    this.#internals.ariaDisabled = String(this.disabled);
    return html`<span part="base" ?data-selected=${this.selected} ?data-disabled=${this.disabled}>
      <span part="effects" aria-hidden="true"></span>
      <slot name="start"></slot>
      <slot></slot>
    </span>`;
  }
}

/** What a tab shows. Slot: the content. Part: `base`. */
export class CuttleTabPanel extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    label: { state: true },
  };

  /** The value of its tab. */
  declare value: string;
  /** Set by the tabs: the text of the tab. */
  declare label: string;

  protected override readonly component = "tab-panel";
  protected override readonly componentStyles = {
    base: `
      :host { display: block; }
      :host(:focus-visible) {
        outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
        outline-offset: var(--cuttle-focus-offset);
      }
      [part="base"] { color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
    `,
    forcedColors: "",
  };
  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.#internals.role = "tabpanel";
  }

  protected override render(): unknown {
    this.#internals.ariaLabel = this.label;
    return html`<div part="base"><slot></slot></div>`;
  }
}
