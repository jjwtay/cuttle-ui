/** The button group: buttons that are joined, such as a button with a menu beside it. */
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

/** Where a button is in its group. The button then draws only the corners that it needs. */
const PLACE = "data-group";

/** The button itself, or the one that opens a menu. */
const buttonOf = (child: Element): Element | null =>
  child.localName === "cuttle-button"
    ? child
    : child.querySelector('cuttle-button[slot="trigger"]');

/**
 * Joins buttons.
 *
 * Slot: `<cuttle-button>` elements, and a `<cuttle-menu>` with a button in it. Part: `base`.
 */
export class CuttleButtonGroup extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = { label: {} };

  /** What the buttons are for, for a screen reader. */
  declare label: string;

  protected override readonly component = "button-group";
  protected override readonly componentStyles = {
    base: `
      :host { display: inline-flex; vertical-align: middle; }
      [part="base"] { display: inline-flex; }`,
    forcedColors: "",
  };
  #marked: readonly Element[] = [];

  constructor() {
    super();
    this.label = "";
  }

  protected override render(): unknown {
    return html`<div part="base" role="group" aria-label=${this.label || nothing}>
      <slot @slotchange=${this.#sync}></slot>
    </div>`;
  }
  readonly #sync = (): void => {
    const buttons = [...this.children].map(buttonOf).filter((one) => one !== null);
    for (const button of this.#marked) if (!buttons.includes(button)) button.removeAttribute(PLACE);
    this.#marked = buttons;
    const last = buttons.length - 1;
    for (const [index, button] of buttons.entries()) {
      if (last === 0) button.removeAttribute(PLACE);
      else button.setAttribute(PLACE, index === 0 ? "start" : index === last ? "end" : "middle");
    }
  };
}
