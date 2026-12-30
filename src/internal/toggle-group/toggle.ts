/** One button of a toggle group. The group does everything but drawing it. */
import { UNDER } from "../bar-variables.js";
import type { ButtonSize } from "../button/button.js";
import { strong } from "../css.js";
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

const base = `
  :host { display: inline-flex; outline: none; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    background-color: ${UNDER};
    font-family: var(--cuttle-font-family);
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  [data-disabled] { cursor: default; }
  ${strong(':is([data-place="start"], [data-place="middle"]):not([data-stacked])')} { border-start-end-radius: 0; border-end-end-radius: 0; }
  ${strong(':is([data-place="end"], [data-place="middle"]):not([data-stacked])')} { border-start-start-radius: 0; border-end-start-radius: 0; }
  ${strong(':is([data-place="start"], [data-place="middle"])[data-stacked]')} { border-end-start-radius: 0; border-end-end-radius: 0; }
  ${strong(':is([data-place="end"], [data-place="middle"])[data-stacked]')} { border-start-start-radius: 0; border-start-end-radius: 0; }
  /* Under each other, in a toolbar at a side of the page. */
  ${strong('[data-stacked]:not([data-place="only"])')} { margin-inline-start: 0; }
  ${strong('[data-stacked]:is([data-place="middle"], [data-place="end"])')} { margin-block-start: calc(-1 * var(--cuttle-border-width)); }
  :host(:focus-visible) { z-index: 1; }
  :host(:focus-visible) [part="base"] {
    z-index: 1;
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  [part="effects"] { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  ::slotted(svg) { flex: none; width: 1.25em; height: 1.25em; }
`;
const forcedColors = `
  [part="base"] { border: 1px solid ButtonBorder; background: ButtonFace; color: ButtonText; opacity: 1; }
  [data-selected] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  [data-disabled] { border-color: GrayText; color: GrayText; }
  :host(:focus-visible) [part="base"] { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="effects"] { display: none; }
`;

/** Where it is in the group. */
export type TogglePlace = "start" | "middle" | "end" | "only";

/** One choice in a `<cuttle-toggle-group>`. Slot: the label or an icon. Parts: `base` and `effects`. */
export class CuttleToggle extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    disabled: { type: Boolean, reflect: true },
    selected: { state: true },
    disabledByGroup: { state: true },
    size: { state: true },
    place: { state: true },
    stacked: { state: true },
  };

  /** The value of the group when this one is chosen. */
  declare value: string;
  /** Whether it cannot be chosen. */
  declare disabled: boolean;
  /** Set by the group. The attribute `selected` chooses it at the start. */
  declare selected: boolean;
  /** Set by the group. */
  declare disabledByGroup: boolean;
  /** Set by the group. */
  declare size: ButtonSize;
  /** Set by the group. */
  declare place: TogglePlace;
  /** Set by the group: whether they lie under each other. */
  declare stacked: boolean;

  protected override readonly component = "toggle";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.value = "";
    this.disabled = false;
    this.selected = false;
    this.disabledByGroup = false;
    this.size = "medium";
    this.place = "only";
    this.stacked = false;
    this.internals.role = "button";
  }
  /** Whether it can be chosen now. */
  get usable(): boolean {
    return !this.disabled && !this.disabledByGroup;
  }

  protected override render(): unknown {
    this.internals.ariaPressed = String(this.selected);
    this.internals.ariaDisabled = String(!this.usable);
    return html`<span
      part="base"
      data-size=${this.size}
      data-place=${this.place}
      ?data-stacked=${this.stacked}
      ?data-selected=${this.selected}
      ?data-disabled=${!this.usable}
      ><span part="effects" aria-hidden="true"></span><slot></slot
    ></span>`;
  }
}
