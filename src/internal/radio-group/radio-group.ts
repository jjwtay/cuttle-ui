/** The radio group: one choice of a few that are all visible. */
import type { ControlSize } from "../form/field.js";
import { FormControl } from "../form/form-control.js";
import type { Problem } from "../form/form-control.js";
import { missing } from "../form/required.js";
import { intentStylesFor } from "../intents.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";
import { CuttleRadio } from "./radio.js";

const base = `
  ${intentStylesFor("primary")}
  :host { display: block; }
  [part="base"] { color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
  [part="label"][hidden], [part="help"]:empty { display: none; }
  [part="required"] { margin-inline-start: 0.25em; }
  [part="items"] { display: flex; flex-direction: column; align-items: flex-start; }
  :host([orientation="horizontal"]) [part="items"] { flex-direction: row; flex-wrap: wrap; }
`;

/** The direction in which the choices are laid out. */
export type Orientation = "vertical" | "horizontal";

const STEPS: Readonly<Record<string, number>> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

/**
 * A group of `<cuttle-radio>`, of which one can be chosen.
 *
 * Slot: the choices. Event: `change`. Parts: `base`, `label`, `required`, `items` and `help`.
 */
export class CuttleRadioGroup extends FormControl {
  static override shadowRootOptions: ShadowRootInit = { mode: "open" };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    value: {},
    size: { reflect: true, useDefault: true },
    intent: { reflect: true, useDefault: true },
    orientation: { reflect: true, useDefault: true },
  };

  /** What the choice is about. */
  declare label: string;
  /** The value of the chosen one. The attribute is what a reset goes back to. */
  declare value: string;
  /** Default: `medium`. */
  declare size: ControlSize;
  /** The color of the chosen one. Default: `primary`. */
  declare intent: Intent;
  /** Default: `vertical`. */
  declare orientation: Orientation;

  protected override readonly component = "radio-group";
  protected override readonly componentStyles = { base, forcedColors: "" };

  constructor() {
    super();
    this.label = "";
    this.value = "";
    this.size = "medium";
    this.intent = "primary";
    this.orientation = "vertical";
    this.internals.role = "radiogroup";
    this.addEventListener("click", this.#clicked);
    this.addEventListener("keydown", this.#keyPressed);
  }

  get #radios(): readonly CuttleRadio[] {
    return [...this.querySelectorAll("*")].filter((element) => element instanceof CuttleRadio);
  }
  protected override formValue(): string | null {
    return this.#radios.some(({ value }) => value === this.value) ? this.value : null;
  }
  protected override problem(): Problem | undefined {
    return this.required && this.formValue() === null ? missing("radio") : undefined;
  }
  protected override resetValue(): void {
    this.value = this.getAttribute("value") ?? "";
  }
  /** Called by the browser to bring back the value, for example after going back. */
  formStateRestoreCallback(state: unknown): void {
    if (typeof state === "string") this.value = state;
  }
  /** Focuses the chosen one, or the first. */
  override focus(options?: FocusOptions): void {
    this.#radios.find((radio) => radio.tabIndex === 0)?.focus(options);
  }

  protected override render(): unknown {
    const { shownError: error, label } = this;
    const { internals } = this;
    internals.ariaLabel = this.getAttribute("aria-label") ?? label;
    internals.ariaDescription = error || this.help;
    internals.ariaInvalid = String(error !== "");
    internals.ariaRequired = String(this.required);
    internals.ariaOrientation = this.orientation;
    return html`<div
      part="base"
      data-size=${this.size}
      ?data-invalid=${error !== ""}
      ?data-disabled=${this.isDisabled}
    >
      <div part="label" aria-hidden="true" ?hidden=${label === ""}>
        ${label}${this.required ? html`<span part="required">*</span>` : nothing}
      </div>
      <div part="items"><slot @slotchange=${this.#sync}></slot></div>
      <div part="help" aria-live="polite">${error || this.help}</div>
    </div>`;
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#sync();
  }

  /** Gives each choice its state. Only one of them can be reached with Tab. */
  readonly #sync = (): void => {
    const radios = this.#radios;
    for (const radio of radios) {
      radio.checked = radio.value === this.value;
      radio.disabledByGroup = this.isDisabled;
      radio.size = this.size;
    }
    const usable = radios.filter((radio) => radio.usable);
    const reachable = usable.find((radio) => radio.checked) ?? usable[0];
    for (const radio of radios) radio.tabIndex = radio === reachable ? 0 : -1;
    this.syncForm();
  };

  #choose(radio: CuttleRadio): void {
    radio.focus();
    if (radio.value === this.value) return;
    this.value = radio.value;
    this.#sync();
    this.announce("input", "change");
  }

  readonly #clicked = (event: Event): void => {
    const radio = this.#radios.find((one) => event.composedPath().includes(one));
    if (radio?.usable) this.#choose(radio);
  };

  readonly #keyPressed = (event: KeyboardEvent): void => {
    const usable = this.#radios.filter((radio) => radio.usable);
    const index = usable.findIndex((radio) => radio === event.target);
    if (index < 0 || event.ctrlKey || event.metaKey || event.altKey) return;
    const rtl = getComputedStyle(this).direction === "rtl" && /Left|Right/.test(event.key);
    const step = (STEPS[event.key] ?? 0) * (rtl ? -1 : 1);
    const next =
      event.key === " " ? usable[index] : step && usable.at((index + step) % usable.length);
    if (!next) return;
    event.preventDefault();
    this.#choose(next);
  };
}
