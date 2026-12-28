/** The textarea: several lines of text. */
import { fieldBase, fieldForcedColors } from "../form/styles.js";
import { TextControl } from "../form/text-control.js";
import { html, live, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

const base = `
  ${fieldBase}
  [part="control"] { align-items: stretch; }
  [part="input"] { white-space: pre-wrap; overflow-wrap: break-word; overflow: auto; resize: vertical; }
  :host([resize="none"]) [part="input"] { resize: none; }
  :host([resize="auto"]) [part="input"] { resize: none; field-sizing: content; }
`;

/** Whether the reader can change its height, or it grows with the text. */
export type TextareaResize = "vertical" | "none" | "auto";

/**
 * A textarea.
 *
 * Events and parts are those of the text field.
 */
export class CuttleTextarea extends TextControl {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    rows: { type: Number },
    resize: { reflect: true, useDefault: true },
  };

  /** Its height in lines. Default: 3. */
  declare rows: number;
  /** Default: `vertical`. */
  declare resize: TextareaResize;

  protected override readonly component = "textarea";
  protected override readonly componentStyles = { base, forcedColors: fieldForcedColors };
  readonly #checker = document.createElement("textarea");

  constructor() {
    super();
    this.rows = 3;
    this.resize = "vertical";
  }

  protected override checker(): HTMLTextAreaElement {
    this.#checker.required = this.required;
    return this.#checker;
  }

  protected override control(): unknown {
    return html`<textarea
      part="input"
      id="input"
      .value=${live(this.value)}
      rows=${this.rows}
      placeholder=${this.placeholder}
      ?disabled=${this.isDisabled}
      ?readonly=${this.readOnly}
      ?required=${this.required}
      minlength=${this.minLength ?? nothing}
      maxlength=${this.maxLength ?? nothing}
      autocomplete=${this.autocomplete || nothing}
      aria-label=${this.hiddenLabel}
      aria-describedby="help"
      aria-invalid=${String(this.shownError !== "")}
      @input=${this.whenInput}
      @change=${this.whenChanged}
    ></textarea>`;
  }
}
