/** The base of what looks like a box with a label: the text field, the textarea and the select. */
import { sizeInBar } from "../bar.js";
import { icon } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { FormControl } from "./form-control.js";

/** The size of a control. */
export type ControlSize = "small" | "medium" | "large";
/** The size of a field. `extra-small` is 24px high, for a mouse. */
export type FieldSize = "extra-small" | ControlSize;

const isFilled = (slot: HTMLSlotElement): boolean => slot.assignedNodes().length > 0;

/** Whether something in the box handles a press itself. */
const isInteractive = (target: EventTarget): boolean =>
  target instanceof Element &&
  target.matches(
    '#input, [part="popup"], button, a, input, select, textarea, [tabindex], cuttle-button',
  );

/** Draws the label, the box and the help text around a control. */
export abstract class Field extends FormControl {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    size: { reflect: true, useDefault: true },
    placeholder: {},
    focused: { state: true },
  };

  /** Its name for the reader. */
  declare label: string;
  /** Default: `medium`. In a skinny bar and in a ribbon that is `extra-small`. */
  declare size: FieldSize;
  /** An example, shown while it is empty. */
  declare placeholder: string;
  declare protected focused: boolean;

  constructor() {
    super();
    this.label = "";
    this.size = "medium";
    this.placeholder = "";
    this.focused = false;
  }

  /** The element with the value. It has the id `input`. */
  protected abstract control(): unknown;
  /** Whether it shows something, so that a label inside it has to move away. */
  protected abstract get filled(): boolean;
  /** Something after the control, such as an arrow. */
  protected trailing(): unknown {
    return nothing;
  }
  /** What the visible label says. */
  protected get labelText(): string {
    return this.slotText.read("label", this.label);
  }
  /** The accessible name when there is no visible label. */
  protected get hiddenLabel(): unknown {
    return this.labelText ? nothing : (this.getAttribute("aria-label") ?? nothing);
  }

  protected override render(): unknown {
    const { label, labelText, required, shownError: error } = this;
    const isLabeled = label !== "" || this.slotText.has("label");
    const mark = required ? html`<span part="required" aria-hidden="true">*</span>` : nothing;
    return html`<div
      part="base"
      data-size=${sizeInBar(this, this.size)}
      ?data-filled=${this.filled}
      ?data-focused=${this.focused}
      ?data-invalid=${error !== ""}
      ?data-disabled=${this.isDisabled}
      ?data-labeled=${isLabeled}
      @focusin=${this.#focusChanged}
      @focusout=${this.#focusChanged}
    >
      <label part="label" id="label" for="input" ?hidden=${!isLabeled} @click=${this.#labelClicked}
        >${this.labelSlot(label)}${mark}</label
      >
      <div part="control" @mousedown=${this.#pressed}>
        <slot name="start" @slotchange=${this.#slotChanged}></slot>
        ${this.control()}
        ${icon("status-icon", "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v6M12 16v1")}
        <slot name="end" @slotchange=${this.#slotChanged}></slot>
        ${this.trailing()}
        <fieldset part="outline" aria-hidden="true">
          <legend><span>${labelText}${required ? " *" : ""}</span></legend>
        </fieldset>
      </div>
      ${this.helpArea()}
    </div>`;
  }

  readonly #pressed = (event: MouseEvent): void => {
    const box = event.currentTarget as HTMLElement;
    const path = event.composedPath();
    const inner = path.slice(0, path.indexOf(box));
    if (event.button !== 0 || this.isDisabled || inner.some(isInteractive)) return;
    // Otherwise the browser takes the focus away again.
    event.preventDefault();
    this.shadowRoot?.querySelector<HTMLElement>("#input")?.focus();
  };
  /** Only the focus: a browser would also click the button of a select. */
  readonly #labelClicked = (event: Event): void => {
    const path = event.composedPath();
    // A link in the label still leads somewhere.
    if (path.slice(0, path.indexOf(event.currentTarget as Element)).some(isInteractive)) return;
    event.preventDefault();
    this.shadowRoot?.querySelector<HTMLElement>("#input")?.focus();
  };
  readonly #focusChanged = (event: Event): void => {
    this.focused = event.type === "focusin";
  };
  readonly #slotChanged = (event: Event): void => {
    const slot = event.currentTarget as HTMLSlotElement;
    this.shadowRoot
      ?.querySelector('[part="base"]')
      ?.toggleAttribute(slot.name === "start" ? "data-has-start" : "data-has-end", isFilled(slot));
  };
}
