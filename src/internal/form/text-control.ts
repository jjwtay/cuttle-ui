/** The base of the text field and the textarea, which hold text that the reader types. */
import type { PropertyOptions } from "../lit.js";
import { Field } from "./field.js";
import type { Problem } from "./form-control.js";

type NativeControl = HTMLInputElement | HTMLTextAreaElement;

const FLAGS = [
  "badInput",
  "patternMismatch",
  "rangeOverflow",
  "rangeUnderflow",
  "stepMismatch",
  "tooLong",
  "tooShort",
  "typeMismatch",
  "valueMissing",
] as const;

/** Leaves the checks to a real control of the browser, which knows them all in every language. */
export abstract class TextControl extends Field {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    readOnly: { type: Boolean, attribute: "readonly" },
    minLength: { type: Number, attribute: "minlength" },
    maxLength: { type: Number, attribute: "maxlength" },
    autocomplete: {},
  };

  /** The text in it. The attribute is what a reset goes back to. */
  declare value: string;
  /** Whether its text can be read and copied, and not changed. */
  declare readOnly: boolean;
  /** The least number of characters. */
  declare minLength: number | undefined;
  /** The greatest number of characters. */
  declare maxLength: number | undefined;
  /** What the browser may fill in, such as `email`. */
  declare autocomplete: string;

  constructor() {
    super();
    this.value = "";
    this.readOnly = false;
    this.autocomplete = "";
  }

  /** A control that is not in the page, with everything that decides whether the value is right. */
  protected abstract checker(): NativeControl;

  protected get native(): NativeControl | null {
    return this.shadowRoot?.querySelector<NativeControl>("#input") ?? null;
  }
  protected override get filled(): boolean {
    return this.value !== "";
  }
  protected override formValue(): string {
    return this.value;
  }
  protected override problem(): Problem | undefined {
    if (this.readOnly) return undefined;
    const { native } = this;
    const checker = this.checker();
    checker.value = this.value;
    // Only the control in the page knows whether the reader typed something that is not a value.
    const source =
      native && native.value === this.value && !native.validity.valid ? native : checker;
    const flags = Object.fromEntries(
      FLAGS.filter((flag) => source.validity[flag]).map((flag) => [flag, true]),
    );
    return Object.keys(flags).length > 0
      ? { flags, message: source.validationMessage || "Not valid" }
      : undefined;
  }
  protected override resetValue(): void {
    this.value = this.getAttribute("value") ?? "";
  }
  /** Called by the browser to bring back the value, for example after going back. */
  formStateRestoreCallback(state: unknown): void {
    if (typeof state === "string") this.value = state;
  }

  /** Selects all text. */
  select(): void {
    this.native?.select();
  }

  /** The `input` event itself also reaches the page. */
  protected readonly whenInput = (event: Event): void => {
    this.value = (event.target as NativeControl).value;
  };
  protected readonly whenChanged = (): void => this.announce("change");
}
