/** One choice in a radio group. The group does everything but drawing it. */
import { CuttleElement } from "../element.js";
import { toggleBase, toggleForcedColors } from "../form/toggle-styles.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

const base = `
  ${toggleBase}
  :host { outline: none; }
  [part="box"] {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.125em;
    height: 1.125em;
    border: 1px solid var(--cuttle-border-control);
    border-radius: 50%;
  }
  [part="mark"] { width: 50%; height: 50%; border-radius: 50%; background: currentColor; }
  [part="base"]:not([data-checked]) [part="mark"] { visibility: hidden; }
  :host(:focus-visible) [part="box"] {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
`;
const forcedColors = `
  ${toggleForcedColors}
  :host(:focus-visible) [part="box"] { outline: 2px solid Highlight; outline-offset: 2px; }
`;

/**
 * One choice in a `<cuttle-radio-group>`.
 *
 * Slot: the label. Parts: `base`, `control`, `box`, `mark`, `label` and `effects`.
 */
export class CuttleRadio extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    disabled: { type: Boolean, reflect: true },
    checked: { state: true },
    disabledByGroup: { state: true },
    size: { state: true },
  };

  /** The value of the group when this one is chosen. */
  declare value: string;
  /** Whether it cannot be chosen. */
  declare disabled: boolean;
  /** Set by the group. */
  declare checked: boolean;
  /** Set by the group. */
  declare disabledByGroup: boolean;
  /** Set by the group. */
  declare size: string;

  protected override readonly component = "radio";
  protected override readonly componentStyles = { base, forcedColors };
  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.value = "";
    this.disabled = false;
    this.checked = false;
    this.disabledByGroup = false;
    this.size = "medium";
    this.#internals.role = "radio";
  }

  /** Whether it can be chosen now. */
  get usable(): boolean {
    return !this.disabled && !this.disabledByGroup;
  }

  protected override render(): unknown {
    this.#internals.ariaChecked = String(this.checked);
    this.#internals.ariaDisabled = String(!this.usable);
    return html`<span
      part="base"
      data-size=${this.size}
      ?data-checked=${this.checked}
      ?data-disabled=${!this.usable}
    >
      <span part="control" aria-hidden="true">
        <span part="effects"></span>
        <span part="box"><span part="mark"></span></span>
      </span>
      <span part="label"><slot></slot></span>
    </span>`;
  }
}
