/** The divider: a line between things, which can have a word in it. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Orientation } from "../radio-group/radio-group.js";
import { flagSlot } from "../slots.js";

const base = `
  :host { display: block; }
  :host([orientation="vertical"]) { display: inline-block; align-self: stretch; min-height: 1em; vertical-align: middle; }
  [part="base"] {
    --_line: var(--cuttle-border-width) solid var(--cuttle-color-border);
    display: flex;
    align-items: center;
    height: 100%;
    color: var(--cuttle-color-on-surface-muted);
    font-family: var(--cuttle-font-family);
  }
  [part="base"]::before, [part="base"]::after { flex: 1 1 0; border-top: var(--_line); content: ""; }
  [part="base"]:not([data-has-content])::after { display: none; }
  [part="label"] { flex: none; }
  [part="base"]:not([data-has-content]) [part="label"] { display: none; }
  [data-orientation="vertical"] { flex-direction: column; }
  [data-orientation="vertical"]::before, [data-orientation="vertical"]::after { border: 0; border-inline-start: var(--_line); }
`;

/** A divider. Slot: a word in the middle of the line. Parts: `base` and `label`. */
export class CuttleDivider extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    orientation: { reflect: true, useDefault: true },
  };

  /** Default: `horizontal`. A vertical one needs a flex container, or a height. */
  declare orientation: Orientation;

  protected override readonly component = "divider";
  protected override readonly componentStyles = {
    base,
    forcedColors: `[part="base"] { --_line: 1px solid CanvasText; }`,
  };
  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.orientation = "horizontal";
    this.#internals.role = "separator";
  }

  protected override render(): unknown {
    this.#internals.ariaOrientation = this.orientation;
    return html`<div part="base" data-orientation=${this.orientation}>
      <span part="label"><slot @slotchange=${this.#slotChanged}></slot></span>
    </div>`;
  }
  readonly #slotChanged = (event: Event): void => {
    flagSlot(event, this.shadowRoot?.querySelector('[part="base"]'));
    // The name of the separator is the word in it.
    this.#internals.ariaLabel = this.textContent.trim() || null;
  };
}
