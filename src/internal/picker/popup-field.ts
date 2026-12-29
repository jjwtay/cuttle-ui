/** The base of the fields with a button that opens something to choose from. */
import { icon } from "../icon.js";
import { Field } from "../form/field.js";
import { fieldBase, fieldForcedColors } from "../form/styles.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { Popup } from "../popup/popup.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";
import { languageOf } from "./language.js";

/** Before the theme. */
export const pickerBase = `
  ${fieldBase}
  ${popupBase}
  [part="toggle"] {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    min-height: 24px;
    border-radius: 4px;
    color: var(--cuttle-color-on-surface-muted);
    cursor: pointer;
  }
  [part="toggle"]:disabled { cursor: default; opacity: 0.5; }
  [part="toggle"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: 0;
  }
`;
/** Windows high contrast mode, after the theme. */
export const pickerForcedColors: string = fieldForcedColors + popupForcedColors;

/** Opens and closes the popup, and says so. */
export abstract class PopupField extends Field {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    min: {},
    max: {},
    locale: {},
    openLabel: { attribute: "open-label" },
    formatError: { attribute: "format-error" },
    open: { state: true },
  };

  /** The first value that is allowed. */
  declare min: string;
  /** The last value that is allowed. */
  declare max: string;
  /** The language, such as `en-GB`. Default: that of the page. */
  declare locale: string;
  /** The name of the button that opens it. */
  declare openLabel: string;
  /** The problem when something else is typed. */
  declare formatError: string;
  declare protected open: boolean;
  readonly #popup = new Popup({
    host: this,
    element: () => this.#panel,
    anchor: () => this.shadowRoot?.querySelector('[part="control"]') ?? null,
    placement: () => ({ side: "bottom", align: "start" }),
    dismiss: (reason) => this.closePicker(reason === "escape"),
  });

  constructor() {
    super();
    this.min = "";
    this.max = "";
    this.locale = "";
    this.openLabel = "Open";
    this.formatError = "Not valid";
    this.open = false;
  }

  /** What the popup shows. */
  protected abstract picker(): unknown;
  /** The icon of the button. */
  protected abstract readonly icon: string;
  /** Focuses something in the popup. */
  protected abstract focusPicker(): void;

  protected get language(): string {
    return languageOf(this, this.locale);
  }
  get #panel(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="popup"]') ?? null;
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.open = false;
    void this.#popup.close();
  }

  protected override trailing(): unknown {
    return html`<button
        part="toggle"
        type="button"
        aria-label=${this.openLabel}
        aria-haspopup="dialog"
        aria-expanded=${String(this.open)}
        ?disabled=${this.isDisabled}
        @click=${this.togglePicker}
      >
        ${icon("toggle-icon", this.icon)}
      </button>
      <div
        part="popup"
        popover="manual"
        role="dialog"
        aria-label=${this.openLabel}
        @focusout=${this.#focusLeft}
      >
        ${this.open ? this.picker() : nothing}
      </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (this.open) this.#popup.open();
  }

  protected closePicker(focus: boolean): void {
    if (!this.open) return;
    this.open = false;
    if (focus) this.shadowRoot?.querySelector<HTMLElement>('[part="toggle"]')?.focus();
    void this.#popup.close();
    this.dispatchEvent(new CustomEvent("cuttle-close"));
  }
  protected readonly togglePicker = (): void => {
    if (this.open) {
      this.closePicker(true);
      return;
    }
    this.open = true;
    this.dispatchEvent(new CustomEvent("cuttle-open"));
    void this.updateComplete.then(() => this.focusPicker());
  };

  readonly #focusLeft = ({ relatedTarget: next }: FocusEvent): void => {
    const toggle = this.shadowRoot?.querySelector('[part="toggle"]');
    // The button closes it by itself.
    if (next instanceof Node && next !== toggle && !this.isInPicker(next)) this.closePicker(false);
  };
  /** Whether something is in the popup. */
  protected isInPicker(node: Node): boolean {
    return this.#panel?.contains(node) ?? false;
  }
}
