/** A period that a reader often needs, in the popup of the date range picker. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

const base = `
  :host { display: block; }
  [part="base"] {
    all: unset;
    box-sizing: border-box;
    display: block;
    width: 100%;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="base"]:disabled { cursor: default; opacity: 0.5; }
  [part="base"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
`;
const forcedColors = `
  [data-selected] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  [part="base"]:disabled { color: GrayText; opacity: 1; }
  [part="base"]:focus-visible { outline: 2px solid Highlight; }
`;

/**
 * A shortcut in a `<cuttle-date-range-picker>`, such as "Last 30 days".
 *
 * Slot: its text. Part: `base`.
 */
export class CuttleDateShortcut extends CuttleElement {
  static override shadowRootOptions: ShadowRootInit = { mode: "open", delegatesFocus: true };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    end: {},
    selected: { state: true },
    usable: { state: true },
  };

  /** The first day: `2026-12-31`, or a number of days from today, such as `-29`. */
  declare value: string;
  /** The last day, in the same way. `0` is today. */
  declare end: string;
  /** Set by the picker: whether this is the period that is chosen. */
  declare selected: boolean;
  /** Set by the picker: whether its period is allowed. */
  declare usable: boolean;

  protected override readonly component = "date-shortcut";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.value = "";
    this.end = "";
    this.selected = false;
    this.usable = true;
  }

  protected override render(): unknown {
    return html`<button
      part="base"
      type="button"
      aria-pressed=${String(this.selected)}
      ?data-selected=${this.selected}
      ?disabled=${!this.usable}
    >
      <slot></slot>
    </button>`;
  }
}
