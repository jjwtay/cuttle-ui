/** The base of the fields with one value to type, or to choose from a popup. */
import type { Problem } from "../form/form-control.js";
import { submitImplicitly } from "../form/submit.js";
import { html, live } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { PopupField } from "./popup-field.js";

/** Keeps what is typed, what is chosen and the value of the form in step. */
export abstract class TypedField extends PopupField {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    text: { state: true },
  };

  /** The value, in the form that the browser uses too. The attribute is what a reset goes back to. */
  declare value: string;
  /** What is in the field, which can be something that is not a value. */
  declare protected text: string;

  constructor() {
    super();
    this.value = "";
    this.text = "";
  }

  /** The value that a text stands for, or `undefined`. */
  protected abstract read(text: string): string | undefined;
  /** A value as the reader writes it. */
  protected abstract write(value: string): string;
  /** How to write one. */
  protected abstract get pattern(): string;
  /** What an empty field shows, when the page gives no example. */
  protected get emptyText(): string {
    return this.pattern;
  }
  /** What is wrong with the value itself, if anything. */
  protected abstract valueProblem(): Problem | undefined;
  /** Whether the value has to be written again. */
  protected isRewritten(changed: ReadonlyMap<PropertyKey, unknown>): boolean {
    return changed.has("value") && this.value !== "";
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
    return this.valueProblem();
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
  protected override control(): unknown {
    return html`<input
      part="input"
      id="input"
      type="text"
      autocomplete="off"
      .value=${live(this.text)}
      placeholder=${this.placeholder || this.emptyText}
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
  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    // Some frameworks say with `null` that there is none.
    this.value ??= "";
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    // What is typed stays while it does not stand for a value.
    if (this.isRewritten(changed))
      this.text = this.value === "" ? this.text : this.write(this.value);
    else if (changed.get("value")) this.text = this.#kept;
    this.#kept = "";
  }
  /** A text that was typed and is not a value. */
  #kept = "";

  /** Whether the reader has changed the value and is not ready yet. */
  #isChanging = false;
  /** Takes a value from the popup, and tells the page. It can still change while a hand turns. */
  protected choose(value: string, isComplete = true): void {
    if (value !== this.value) {
      this.value = value;
      this.#isChanging = true;
      this.announce("input");
    }
    if (!isComplete || !this.#isChanging) return;
    this.#isChanging = false;
    this.announce("change");
  }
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
      this.togglePicker();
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
}
