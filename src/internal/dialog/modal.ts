/** The base of the dialog and the drawer: something above the page that has to be dealt with first. */
import { offColor } from "../bar-color.js";
import { animationsEnded } from "../animations.js";
import { closeButton, closeButtonBase } from "../close-button.js";
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { SAFE } from "../safe-area.js";
import { flagSlot } from "../slots.js";
import { dialogLeft, dialogOpened } from "./open-dialogs.js";
import { lockScroll, unlockScroll } from "./scroll-lock.js";

/** Before the theme. */
export const modalBase = `
  :host { display: contents; }
  ${closeButtonBase}
  dialog {
    box-sizing: border-box;
    position: fixed;
    inset: ${SAFE.top} ${SAFE.inline} ${SAFE.bottom};
    width: auto;
    max-width: none;
    height: auto;
    max-height: none;
    margin: 0;
    padding: 16px;
    overflow: auto;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  dialog[open] { display: flex; }
  dialog::backdrop { background: transparent; }
  [part="scrim"] { position: fixed; inset: 0; background: var(--cuttle-color-scrim); }
  [part="panel"] {
    ${offColor}
    box-sizing: border-box;
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    margin: auto;
    background: var(--cuttle-color-surface-raised);
  }
  [part="title"] { margin: 0; overflow-wrap: anywhere; }
  [part="description"] { margin: 0; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="header"],
  [part="base"]:not([data-has-title]) [part="title"],
  [part="base"]:not([data-has-description]) [part="description"],
  [part="base"]:not([data-has-content]) [part="content"],
  [part="base"]:not([data-has-actions]) [part="actions"] { display: none; }
  [part="actions"] { display: flex; flex-wrap: wrap; justify-content: flex-end; }
`;
/** Windows high contrast mode, after the theme. */
export const modalForcedColors = `
  [part="panel"] { border: 1px solid CanvasText; }
  [part="close"] { color: ButtonText; }
`;

/** Why a dialog closes: `script` when the page did it. */
export type DialogCloseReason = "escape" | "button" | "backdrop";

/** Opens, asks before it closes, and gives the focus back. */
export abstract class Modal extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    open: { type: Boolean, reflect: true },
    closable: { type: Boolean },
    closeLabel: { attribute: "close-label" },
    label: {},
  };

  /** Whether it is open. */
  declare open: boolean;
  /** Whether it has a button with a cross. */
  declare closable: boolean;
  /** The accessible name of that button. Default: `Close`. */
  declare closeLabel: string;
  /** Its accessible name, when it has no title. */
  declare label: string;

  #pressedOutside = false;

  constructor() {
    super();
    this.open = false;
    this.closable = false;
    this.closeLabel = "Close";
    this.label = "";
  }

  /** Whether the rest of the page cannot be used while it is open. */
  protected get blocksPage(): boolean {
    return true;
  }
  /** The side of the window that it is on, for a drawer. */
  protected get place(): string | undefined {
    return undefined;
  }

  get #dialog(): HTMLDialogElement | null {
    return this.shadowRoot?.querySelector("dialog") ?? null;
  }
  /** Opens it. */
  show(): void {
    this.open = true;
  }
  /** Closes it, without asking the page. */
  close(): void {
    this.open = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // It lost its place above the page when it was taken out of it.
    if (this.open) this.requestUpdate("open", false);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    dialogLeft(this);
    unlockScroll(this);
    this.#dialog?.close();
  }

  protected override render(): unknown {
    return html`<dialog
      part="base"
      aria-labelledby=${this.label ? nothing : "title"}
      aria-label=${this.label || nothing}
      ?data-closable=${this.closable}
      data-side=${this.place ?? nothing}
      ?data-beside=${!this.blocksPage}
      @cancel=${this.#cancelled}
      @keydown=${this.#keyPressed}
      @close=${this.#closedByBrowser}
      @pointerdown=${this.#pressed}
      @click=${this.#clicked}
    >
      <div part="scrim"></div>
      <div part="panel">
        <div part="header">
          <h2 part="title" id="title">
            <slot name="title" @slotchange=${this.#slotChanged}></slot>
          </h2>
          <div part="description" id="description">
            <slot name="description" @slotchange=${this.#slotChanged}></slot>
          </div>
          ${this.closable ? closeButton(this.closeLabel, () => this.#request("button")) : nothing}
        </div>
        <div part="content"><slot @slotchange=${this.#slotChanged}></slot></div>
        <div part="actions">
          <slot name="actions" @slotchange=${this.#slotChanged}></slot>
        </div>
      </div>
      <slot name="toasts"></slot>
    </dialog>`;
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const dialog = this.#dialog;
    if (!dialog || !changed.has("open")) return;
    if (this.open) {
      const isNew = !dialog.open;
      const { blocksPage } = this;
      if (isNew && blocksPage) dialog.showModal();
      else if (isNew) dialog.show();
      dialog.dataset["state"] = "open";
      if (blocksPage) {
        lockScroll(this);
        dialogOpened(this);
      }
      if (isNew) this.dispatchEvent(new CustomEvent("cuttle-open"));
    } else if (dialog.open) void this.#leave(dialog);
  }

  async #leave(dialog: HTMLDialogElement): Promise<void> {
    dialog.dataset["state"] = "closing";
    dialogLeft(this);
    await animationsEnded(dialog);
    if (this.open) return;
    delete dialog.dataset["state"];
    dialog.close();
    unlockScroll(this);
    this.dispatchEvent(new CustomEvent("cuttle-closed"));
  }

  /** Asks the page whether the reader can close it. */
  #request(reason: DialogCloseReason): void {
    const event = new CustomEvent("cuttle-close", {
      cancelable: true,
      detail: { reason },
    });
    if (this.dispatchEvent(event)) this.open = false;
  }

  readonly #cancelled = (event: Event): void => {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    this.#request("escape");
  };
  /** A browser only does this itself for a dialog that blocks the page. */
  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (this.blocksPage || event.key !== "Escape" || event.isComposing || event.defaultPrevented)
      return;
    event.preventDefault();
    this.#request("escape");
  };
  /** A browser closes a dialog that keeps refusing Escape. Then this follows. */
  readonly #closedByBrowser = (): void => {
    if (!this.open) return;
    this.open = false;
    dialogLeft(this);
    unlockScroll(this);
  };
  #isOutside(event: Event): boolean {
    const [target] = event.composedPath();
    return (
      target instanceof Element &&
      target.matches('dialog, [part="scrim"]') &&
      this.shadowRoot?.contains(target) === true
    );
  }
  // Only a press that also ends outside, so that selecting text past the edge does not close it.
  readonly #pressed = (event: Event): void => {
    this.#pressedOutside = this.#isOutside(event);
  };
  readonly #clicked = (event: Event): void => {
    if (this.#pressedOutside && this.#isOutside(event)) this.#request("backdrop");
    this.#pressedOutside = false;
  };

  readonly #slotChanged = (event: Event): void => {
    const dialog = this.#dialog;
    if (!dialog) return;
    flagSlot(event, dialog);
    if (dialog.hasAttribute("data-has-description"))
      dialog.setAttribute("aria-describedby", "description");
    else dialog.removeAttribute("aria-describedby");
  };
}
