/** The chip: a small label that can be chosen, or taken away. */
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { intentStylesFor } from "../intents.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";

const base = `
  ${intentStylesFor("neutral")}
  :host { display: inline-flex; vertical-align: middle; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    font-family: var(--cuttle-font-family);
    white-space: nowrap;
  }
  [part="action"] {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    flex: 0 1 auto;
    align-items: center;
    align-self: stretch;
    min-width: 0;
    border-radius: inherit;
  }
  button { cursor: pointer; -webkit-tap-highlight-color: transparent; }
  button:disabled { cursor: default; }
  [part="label"] { overflow: hidden; text-overflow: ellipsis; }
  [part="mark"], [part="remove"] svg {
    flex: none;
    width: 1.25em;
    height: 1.25em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  [part="remove"] {
    all: unset;
    box-sizing: border-box;
    position: relative;
    z-index: 1;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    min-height: 24px;
    border-radius: 50%;
    cursor: pointer;
  }
  button:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus) !important;
    outline-offset: var(--cuttle-focus-offset);
  }
  [part="effects"] { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  [part="base"]:not([data-selectable]) [part="effects"], [data-disabled] [part="effects"] { display: none; }
  ::slotted(svg) { flex: none; width: 1.25em; height: 1.25em; }
`;
const forcedColors = `
  [part="base"] { border: 1px solid ButtonBorder; }
  [data-selected] { forced-color-adjust: none; border-color: Highlight; background: Highlight; color: HighlightText; }
  [data-disabled] { border-color: GrayText; color: GrayText; opacity: 1; }
  [part="effects"] { display: none; }
`;

/** How much a chip stands out. */
export type ChipVariant = "solid" | "soft" | "outline";

/**
 * A chip.
 *
 * Slots: the label, and `start` for an icon or an avatar.
 * Events: `change` when it is chosen or not, and `cuttle-remove` when its cross is pressed. The
 * chip then hides, unless `preventDefault()` is called on the event.
 * Parts: `base`, `action`, `mark`, `label`, `remove` and `effects`.
 */
export class CuttleChip extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    intent: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    selectable: { type: Boolean },
    selected: { type: Boolean, reflect: true },
    removable: { type: Boolean },
    removeLabel: { attribute: "remove-label" },
    disabled: { type: Boolean, reflect: true },
  };

  /** Default: `neutral`. */
  declare intent: Intent;
  /** Default: `solid`. */
  declare variant: ChipVariant;
  /** Default: `medium`. */
  declare size: ControlSize;
  /** Whether the reader can choose it, for example as a filter. */
  declare selectable: boolean;
  /** Whether it is chosen. */
  declare selected: boolean;
  /** Whether it has a button with a cross. */
  declare removable: boolean;
  /** What that button does, for a screen reader. Default: `Remove`. */
  declare removeLabel: string;
  /** Whether it cannot be used. */
  declare disabled: boolean;

  protected override readonly component = "chip";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.intent = "neutral";
    this.variant = "solid";
    this.size = "medium";
    this.selectable = false;
    this.selected = false;
    this.removable = false;
    this.removeLabel = "Remove";
    this.disabled = false;
  }

  /** Puts the focus on its first button. */
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>("button")?.focus(options);
  }

  protected override render(): unknown {
    const { disabled, selectable, selected } = this;
    const content = html`<slot name="start"></slot>${
        selectable && selected
          ? html`<svg part="mark" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>`
          : nothing
      }<span part="label" id="label"><slot></slot></span>`;
    return html`<span
      part="base"
      data-intent=${this.intent}
      data-variant=${this.variant}
      data-size=${this.size}
      ?data-selectable=${selectable}
      ?data-selected=${selected}
      ?data-removable=${this.removable}
      ?data-disabled=${disabled}
      ><span part="effects" aria-hidden="true"></span>${
        selectable
          ? html`<button
              part="action"
              type="button"
              aria-pressed=${String(selected)}
              ?disabled=${disabled}
              @click=${this.#toggle}
            >
              ${content}
            </button>`
          : html`<span part="action">${content}</span>`
      }${
        this.removable
          ? html`<button
              part="remove"
              id="remove"
              type="button"
              aria-label=${this.removeLabel}
              aria-labelledby="remove label"
              ?disabled=${disabled}
              @click=${this.#remove}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
            </button>`
          : nothing
      }</span
    >`;
  }

  readonly #toggle = (): void => {
    this.selected = !this.selected;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  };
  readonly #remove = (): void => {
    if (this.dispatchEvent(new CustomEvent("cuttle-remove", { cancelable: true })))
      this.hidden = true;
  };
}
