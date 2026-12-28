/** The alert: a message in the page. */
import { closeButton, closeButtonBase } from "../close-button.js";
import { CuttleElement } from "../element.js";
import { intentStylesFor } from "../intents.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { flagSlot } from "../slots.js";
import { statusIcon, statusIconBase } from "../status-icon.js";
import type { Intent } from "../variables.js";

const base = `
  ${intentStylesFor("info")}
  :host { display: block; }
  ${closeButtonBase}
  ${statusIconBase}
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: flex-start;
    font-family: var(--cuttle-font-family);
  }
  [part="body"] { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
  [part="base"]:not([data-has-title]) [part="title"] { display: none; }
  [part="close"] { color: inherit; }
`;
const forcedColors = `[part="base"] { border: 1px solid CanvasText; }`;

/**
 * An alert.
 *
 * Slots: the message, `title`, `start` for another icon and `end` for a button.
 * Event: `cuttle-close`. Calling `preventDefault()` on it keeps the alert.
 * Parts: `base`, `icon`, `body`, `title`, `message` and `close`.
 */
export class CuttleAlert extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    intent: { reflect: true, useDefault: true },
    closable: { type: Boolean },
    closeLabel: { attribute: "close-label" },
  };

  /** What kind of message it is. Default: `info`. */
  declare intent: Intent;
  /** Whether it has a button with a cross. */
  declare closable: boolean;
  /** The accessible name of that button. Default: `Close`. */
  declare closeLabel: string;

  protected override readonly component = "alert";
  protected override readonly componentStyles = { base, forcedColors };
  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.intent = "info";
    this.closable = false;
    this.closeLabel = "Close";
  }

  protected override render(): unknown {
    // A screen reader says an alert at once, and a status when it is done with something else.
    this.#internals.role = this.intent === "danger" ? "alert" : "status";
    return html`<div part="base" data-intent=${this.intent} @slotchange=${this.#slotChanged}>
      <slot name="start">${statusIcon(this.intent)}</slot>
      <div part="body">
        <div part="title"><slot name="title"></slot></div>
        <div part="message"><slot></slot></div>
      </div>
      <slot name="end"></slot>
      ${this.closable ? closeButton(this.closeLabel, this.#close) : nothing}
    </div>`;
  }

  readonly #slotChanged = (event: Event): void =>
    flagSlot(event, event.currentTarget as HTMLElement);
  readonly #close = (): void => {
    const event = new CustomEvent("cuttle-close", { cancelable: true });
    if (this.dispatchEvent(event)) this.hidden = true;
  };
}
