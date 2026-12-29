/** The base of the date picker and the time picker: a value to type, or to choose from a popup. */
import { Field } from "../form/field.js";
import type { Problem } from "../form/form-control.js";
import { fieldBase, fieldForcedColors } from "../form/styles.js";
import { submitImplicitly } from "../form/submit.js";
import { html, live, nothing } from "../lit.js";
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
  [part="toggle"] svg { width: 1.25em; height: 1.25em; fill: none; stroke: currentColor; stroke-width: 2; }
`;
/** Windows high contrast mode, after the theme. */
export const pickerForcedColors: string = fieldForcedColors + popupForcedColors;

const FLAGS = ["rangeOverflow", "rangeUnderflow", "valueMissing"] as const;

/** Keeps what is typed, what is chosen and the value of the form in step. */
export abstract class PickerField extends Field {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    min: {},
    max: {},
    locale: {},
    openLabel: { attribute: "open-label" },
    formatError: { attribute: "format-error" },
    open: { state: true },
    text: { state: true },
  };

  /** The value, in the form that the browser uses too. The attribute is what a reset goes back to. */
  declare value: string;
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
  /** What is in the field, which can be something that is not a value. */
  declare protected text: string;

  /** The type of `<input>` that knows what is wrong with a value. */
  protected abstract readonly nativeType: "date" | "time";
  readonly #checker = document.createElement("input");
  readonly #popup = new Popup({
    host: this,
    element: () => this.#panel,
    anchor: () => this.shadowRoot?.querySelector('[part="control"]') ?? null,
    placement: () => ({ side: "bottom", align: "start" }),
    dismiss: (reason) => this.closePicker(reason === "escape"),
  });

  constructor() {
    super();
    this.value = "";
    this.min = "";
    this.max = "";
    this.locale = "";
    this.openLabel = "Open";
    this.formatError = "Not valid";
    this.open = false;
    this.text = "";
  }

  /** The value that a text stands for, or `undefined`. */
  protected abstract read(text: string): string | undefined;
  /** A value as the reader writes it. */
  protected abstract write(value: string): string;
  /** How to write one. */
  protected abstract get pattern(): string;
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
  protected override get filled(): boolean {
    return this.text !== "" || this.value !== "" || this.open;
  }
  protected override formValue(): string {
    return this.value;
  }
  protected override problem(): Problem | undefined {
    if (this.value === "" && this.text.trim() !== "")
      return { flags: { badInput: true }, message: `${this.formatError}: ${this.pattern}` };
    const checker = this.#checker;
    checker.type = this.nativeType;
    checker.required = this.required;
    checker.min = this.min;
    checker.max = this.max;
    checker.value = this.value;
    const flags = Object.fromEntries(
      FLAGS.filter((flag) => checker.validity[flag]).map((flag) => [flag, true]),
    );
    return Object.keys(flags).length > 0
      ? { flags, message: checker.validationMessage || this.formatError }
      : undefined;
  }
  protected override resetValue(): void {
    this.text = "";
    this.value = this.getAttribute("value") ?? "";
    this.requestUpdate("value", undefined);
  }
  /** Called by the browser to bring back the value, for example after going back. */
  formStateRestoreCallback(state: unknown): void {
    if (typeof state === "string") this.value = state;
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.open = false;
    void this.#popup.close();
  }

  protected override control(): unknown {
    return html`<input
      part="input"
      id="input"
      type="text"
      autocomplete="off"
      .value=${live(this.text)}
      placeholder=${this.placeholder || this.pattern}
      ?disabled=${this.isDisabled}
      ?required=${this.required}
      aria-label=${this.hiddenLabel}
      aria-describedby="help"
      aria-invalid=${String(this.shownError !== "")}
      @input=${this.#typed}
      @change=${this.#commit}
      @keydown=${this.#keyPressed}
    />`;
  }
  protected override trailing(): unknown {
    return html`<button
        part="toggle"
        type="button"
        aria-label=${this.openLabel}
        aria-haspopup="dialog"
        aria-expanded=${String(this.open)}
        ?disabled=${this.isDisabled}
        @click=${this.#toggle}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${this.icon} /></svg>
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
    // What is typed stays while it does not stand for a value.
    if ((changed.has("value") && this.value !== "") || changed.has("locale"))
      this.text = this.value === "" ? this.text : this.write(this.value);
    else if (changed.get("value")) this.text = this.#kept;
    this.#kept = "";
    if (this.open) this.#popup.open();
  }
  /** A text that was typed and is not a value. */
  #kept = "";

  /** Takes a value from the popup, and tells the page. */
  protected choose(value: string): void {
    if (value === this.value) return;
    this.value = value;
    this.announce("input", "change");
  }
  protected closePicker(focus: boolean): void {
    if (!this.open) return;
    this.open = false;
    if (focus) this.shadowRoot?.querySelector<HTMLElement>('[part="toggle"]')?.focus();
    void this.#popup.close();
    this.dispatchEvent(new CustomEvent("cuttle-close"));
  }
  readonly #toggle = (): void => {
    if (this.open) {
      this.closePicker(true);
      return;
    }
    this.open = true;
    this.dispatchEvent(new CustomEvent("cuttle-open"));
    void this.updateComplete.then(() => this.focusPicker());
  };

  /** The page hears about it when it is complete: half a date is not a value. */
  readonly #typed = (event: Event): void => {
    event.stopPropagation();
    this.text = (event.target as HTMLInputElement).value;
  };
  readonly #commit = (event?: Event): void => {
    event?.stopPropagation();
    const text = this.text.trim();
    const value = text === "" ? "" : (this.read(text) ?? "");
    const changed = value !== this.value;
    this.#kept = value === "" ? text : "";
    this.value = value;
    // The same value can be written in another way.
    if (value !== "") this.text = this.write(value);
    if (changed) this.announce("input", "change");
    else this.problemShown = true;
  };
  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.key === "ArrowDown" && event.altKey) {
      event.preventDefault();
      this.#toggle();
      return;
    }
    if (event.key !== "Enter" || event.isComposing) return;
    this.#commit();
    const { form } = this;
    // Other listeners can cancel the key.
    setTimeout(() => {
      if (form && !event.defaultPrevented) submitImplicitly(form);
    });
  };
  readonly #focusLeft = ({ relatedTarget: next }: FocusEvent): void => {
    const toggle = this.shadowRoot?.querySelector('[part="toggle"]');
    // The button closes it by itself.
    if (next instanceof Node && next !== toggle && !this.#panel?.contains(next))
      this.closePicker(false);
  };
}
