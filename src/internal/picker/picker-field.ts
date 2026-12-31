/** The base of the pickers for a day, a time and both: with limits, and in the language of the reader. */
import type { Problem } from "../form/form-control.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "./language.js";
import { TypedField } from "./typed-field.js";

const FLAGS = ["rangeOverflow", "rangeUnderflow", "valueMissing"] as const;

/** Asks an `<input>` of the browser what is wrong with a value. */
export abstract class PickerField extends TypedField {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    min: {},
    max: {},
    locale: {},
  };

  /** The first value that is allowed. */
  declare min: string;
  /** The last value that is allowed. */
  declare max: string;
  /** The language, such as `en-GB`. Default: that of the page. */
  declare locale: string;

  /** The type of `<input>` that knows what is wrong with a value. */
  protected abstract readonly nativeType: "date" | "time" | "datetime-local";
  readonly #checker = document.createElement("input");

  constructor() {
    super();
    this.min = "";
    this.max = "";
    this.locale = "";
  }

  protected get language(): string {
    return languageOf(this, this.locale);
  }
  protected override isRewritten(changed: ReadonlyMap<PropertyKey, unknown>): boolean {
    return super.isRewritten(changed) || changed.has("locale");
  }
  protected override valueProblem(): Problem | undefined {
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
}
