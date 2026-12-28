/** One choice in a select. The select does everything but drawing it. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { itemBase, itemForcedColors } from "../popup/styles.js";

/**
 * One choice in a `<cuttle-select>`.
 *
 * Slots: the label, and `start` for an icon. Parts: `base`, `label`, `mark` and `effects`.
 */
export class CuttleOption extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    disabled: { type: Boolean, reflect: true },
    selected: { type: Boolean },
    multiple: { state: true },
  };

  /** What the select gets when it is chosen. */
  declare value: string;
  /** Whether it cannot be chosen. */
  declare disabled: boolean;
  /** Whether it is chosen. The attribute is for the start, and what a reset goes back to. */
  declare selected: boolean;
  /** Set by the select. */
  declare multiple: boolean;

  protected override readonly component = "option";
  protected override readonly componentStyles = {
    base: `${itemBase} [part="mark"] { visibility: hidden; } [data-selected] [part="mark"] { visibility: visible; }`,
    forcedColors: itemForcedColors,
  };
  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.value = "";
    this.disabled = false;
    this.selected = false;
    this.multiple = false;
    this.#internals.role = "option";
  }

  /** The text that the select shows. */
  get label(): string {
    return this.textContent.trim();
  }

  protected override render(): unknown {
    this.#internals.ariaSelected = String(this.selected);
    this.#internals.ariaDisabled = String(this.disabled);
    return html`<div
      part="base"
      ?data-selected=${this.selected}
      ?data-disabled=${this.disabled}
      ?data-multiple=${this.multiple}
    >
      <span part="effects" aria-hidden="true"></span>
      <slot name="start"></slot>
      <span part="label"><slot></slot></span>
      <svg part="mark" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </div>`;
  }
}
