/** The toast: a message above the page, which leaves by itself. */
import { animationsEnded } from "../animations.js";
import { closeButton, closeButtonBase } from "../close-button.js";
import { CuttleElement } from "../element.js";
import { intentStylesFor } from "../intents.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { flagSlot } from "../slots.js";
import { statusIcon, statusIconBase } from "../status-icon.js";
import type { Intent } from "../variables.js";

const base = `
  ${intentStylesFor("neutral")}
  :host { display: block; pointer-events: auto; }
  ${closeButtonBase}
  ${statusIconBase}
  [part="base"] {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    background: var(--cuttle-color-surface-raised);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  [part="body"] { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
  [part="base"]:not([data-has-title]) [part="title"] { display: none; }
  [part="close"] { color: inherit; }
`;
const forcedColors = `[part="base"] { border: 1px solid CanvasText; }`;

/**
 * A toast, inside a `<cuttle-toaster>`. The function `toast()` makes both.
 *
 * Slots: the message, `title`, `start` for an icon and `end` for a button.
 * Event: `cuttle-close`, when it starts to leave.
 * Parts: `base`, `icon`, `body`, `title`, `message` and `close`.
 */
export class CuttleToast extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    intent: { reflect: true, useDefault: true },
    duration: { type: Number },
    closable: { type: Boolean },
    closeLabel: { attribute: "close-label" },
  };

  /** What kind of message it is. Default: `neutral`. */
  declare intent: Intent;
  /** How long it stays, in milliseconds. With 0 it stays until it is closed. Default: 5000. */
  declare duration: number;
  /** Whether it has a button with a cross. */
  declare closable: boolean;
  /** The accessible name of that button. Default: `Close`. */
  declare closeLabel: string;

  protected override readonly component = "toast";
  protected override readonly componentStyles = { base, forcedColors };
  readonly #internals: ElementInternals = this.attachInternals();
  #timer: ReturnType<typeof setTimeout> | undefined;
  #left: number | undefined;
  #since = 0;
  #leaving = false;

  constructor() {
    super();
    this.intent = "neutral";
    this.duration = 5000;
    this.closable = false;
    this.closeLabel = "Close";
    // It waits while the reader is busy with it.
    for (const type of ["pointerenter", "focusin"]) this.addEventListener(type, () => this.pause());
    for (const type of ["pointerleave", "focusout"])
      this.addEventListener(type, () => this.resume());
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Undefined the first time. Later it was only moved, and goes on with what was left.
    this.#left ??= this.duration;
    this.resume();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.pause();
  }

  /** Stops the time. */
  pause(): void {
    if (this.#timer === undefined) return;
    clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#left = (this.#left ?? this.duration) - (performance.now() - this.#since);
  }
  /** Goes on with the time that was left. */
  resume(): void {
    if (this.duration <= 0 || this.#timer !== undefined || this.#leaving) return;
    if (this.matches(":hover, :focus-within")) return;
    this.#since = performance.now();
    this.#timer = setTimeout(() => void this.close(), Math.max(0, this.#left ?? this.duration));
  }
  /** Takes it away, after the animation of the theme. */
  async close(): Promise<void> {
    if (this.#leaving) return;
    this.#leaving = true;
    clearTimeout(this.#timer);
    this.dispatchEvent(new CustomEvent("cuttle-close"));
    const element = this.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    if (element) {
      element.dataset["state"] = "closing";
      await animationsEnded(element);
    }
    this.remove();
  }

  protected override render(): unknown {
    this.#internals.role = this.intent === "danger" ? "alert" : "status";
    return html`<div
      part="base"
      data-state="open"
      data-intent=${this.intent}
      @slotchange=${this.#slotChanged}
    >
      <slot name="start">${this.intent === "neutral" ? nothing : statusIcon(this.intent)}</slot>
      <div part="body">
        <div part="title"><slot name="title"></slot></div>
        <div part="message"><slot></slot></div>
      </div>
      <slot name="end"></slot>
      ${this.closable ? closeButton(this.closeLabel, () => void this.close()) : nothing}
    </div>`;
  }
  readonly #slotChanged = (event: Event): void =>
    flagSlot(event, event.currentTarget as HTMLElement);
}
