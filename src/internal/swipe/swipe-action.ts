/** A button behind a row, which shows when the row is swiped to the side. */
import { CuttleElement } from "../element.js";
import { intentStylesFor } from "../intents.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { defaultText } from "../slots.js";
import type { Intent } from "../variables.js";

const base = `
  ${intentStylesFor("neutral")}
  :host { display: flex; flex: 1 0 auto; }
  [part="base"] {
    all: unset;
    box-sizing: border-box;
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: var(--cuttle-intent);
    color: var(--cuttle-on-intent);
    font-family: var(--cuttle-font-family);
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="base"]:disabled { cursor: default; }
  [part="base"]:focus-visible {
    outline: var(--cuttle-focus-width) solid currentColor;
    outline-offset: calc(-2 * var(--cuttle-focus-width));
  }
  ::slotted(svg) { flex: none; width: 1.5em; height: 1.5em; }
`;
const forcedColors = `
  [part="base"] { border: 1px solid ButtonBorder; background: ButtonFace; color: ButtonText; }
  [part="base"]:focus-visible { outline-color: Highlight; }
  [part="base"]:disabled { color: GrayText; opacity: 1; }
`;

/** What `cuttle-select` says, and `cuttle-closed`. */
export interface SwipeSelectDetail {
  /** The value of the button. */
  readonly value: string;
}

/**
 * A button behind the row of a `<cuttle-swipe>`, in its slot `start` or `end`.
 *
 * Slots: the text, and `start` for an icon. Event: `cuttle-select`. Part: `base`.
 */
export class CuttleSwipeAction extends CuttleElement {
  static override shadowRootOptions: ShadowRootInit = { mode: "open", delegatesFocus: true };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: { reflect: true },
    intent: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    fullSwipe: { type: Boolean, reflect: true, attribute: "full-swipe" },
    removes: { type: Boolean, reflect: true },
  };

  /** What `cuttle-select` says. */
  declare value: string;
  /** What it is about, such as `danger`. Default: `neutral`. */
  declare intent: Intent;
  /** Whether it cannot be used. */
  declare disabled: boolean;
  /** Whether it happens at once when the row is swiped all the way. For one button of a side. */
  declare fullSwipe: boolean;
  /** Whether the row goes away after it, such as for deleting. */
  declare removes: boolean;

  protected override readonly component = "swipe-action";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.value = "";
    this.intent = "neutral";
    this.disabled = false;
    this.fullSwipe = false;
    this.removes = false;
    this.addEventListener("click", () => this.choose());
  }

  /** Its text, without the icon. */
  get label(): string {
    return this.getAttribute("aria-label") ?? defaultText(this);
  }

  /** Does what a press does. */
  choose(): void {
    if (this.disabled) return;
    const detail: SwipeSelectDetail = { value: this.value };
    this.dispatchEvent(
      new CustomEvent("cuttle-select", { bubbles: true, cancelable: true, detail }),
    );
  }

  protected override render(): unknown {
    return html`<button
      part="base"
      type="button"
      ?disabled=${this.disabled}
      ?data-disabled=${this.disabled}
    >
      <slot name="start"></slot>
      <slot></slot>
    </button>`;
  }
}
