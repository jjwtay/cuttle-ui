/** The text field: one line of text, a number, or anything else that an `<input>` can hold. */
import type { ControlSize } from "../form/field.js";
import { fieldBase, fieldForcedColors } from "../form/styles.js";
import { submitImplicitly } from "../form/submit.js";
import { TextControl } from "../form/text-control.js";
import { html, live, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

export type { ControlSize };
/** What a text field holds. */
export type TextFieldType =
  | "text"
  | "email"
  | "password"
  | "search"
  | "tel"
  | "url"
  | "number"
  | "date"
  | "time"
  | "datetime-local";

/** These always show something, such as the order of day and month. */
const ALWAYS_FILLED: readonly string[] = ["date", "time", "datetime-local"];

/**
 * A text field.
 *
 * Slots: `start` and `end`, for an icon or a unit, `label` and `help` for texts with markup, and
 * `status-icon` for another icon.
 * Events: `input` and `change`, as on an `<input>`.
 * Parts: `base`, `label`, `required`, `control`, `input`, `outline`, `status-icon` and `help`.
 */
export class CuttleTextField extends TextControl {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    type: {},
    min: {},
    max: {},
    step: {},
    pattern: {},
    inputMode: { attribute: "inputmode" },
  };

  /** Default: `text`. */
  declare type: TextFieldType;
  /** The least value of a number or a date. */
  declare min: string | undefined;
  /** The greatest value of a number or a date. */
  declare max: string | undefined;
  /** The steps between values. */
  declare step: string | undefined;
  /** A regular expression that the whole value has to match. */
  declare pattern: string | undefined;

  protected override readonly component = "text-field";
  protected override readonly componentStyles = {
    base: fieldBase,
    forcedColors: fieldForcedColors,
  };
  readonly #checker = document.createElement("input");

  constructor() {
    super();
    this.type = "text";
  }

  protected override get filled(): boolean {
    return super.filled || ALWAYS_FILLED.includes(this.type);
  }
  protected override checker(): HTMLInputElement {
    const checker = this.#checker;
    checker.type = this.type;
    checker.required = this.required;
    for (const name of ["min", "max", "step", "pattern"] as const) {
      const value = this[name];
      if (value === undefined) checker.removeAttribute(name);
      else checker.setAttribute(name, String(value));
    }
    return checker;
  }

  protected override control(): unknown {
    return html`<input
      part="input"
      id="input"
      type=${this.type}
      .value=${live(this.value)}
      placeholder=${this.placeholder}
      ?disabled=${this.isDisabled}
      ?readonly=${this.readOnly}
      ?required=${this.required}
      min=${this.min ?? nothing}
      max=${this.max ?? nothing}
      step=${this.step ?? nothing}
      pattern=${this.pattern ?? nothing}
      minlength=${this.minLength ?? nothing}
      maxlength=${this.maxLength ?? nothing}
      autocomplete=${this.autocomplete || nothing}
      inputmode=${this.inputMode || nothing}
      aria-label=${this.hiddenLabel}
      aria-describedby="help"
      aria-invalid=${String(this.shownError !== "")}
      @input=${this.whenInput}
      @change=${this.whenChanged}
      @keydown=${this.#keyPressed}
    />`;
  }

  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.key !== "Enter" || event.isComposing || !this.form) return;
    const { form } = this;
    // The change event of the browser comes first, and other listeners can cancel the key.
    setTimeout(() => {
      if (!event.defaultPrevented) submitImplicitly(form);
    });
  };
}
