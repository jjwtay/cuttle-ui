/** The toggle group: joined buttons that show what is chosen, also known as a segmented button. */
import { isStacked, sizeInBar, toolbarSideOf } from "../bar.js";
import type { ButtonSize } from "../button/button.js";
import { space } from "../css.js";
import { FormControl } from "../form/form-control.js";
import type { Problem } from "../form/form-control.js";
import { missing } from "../form/required.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { CuttleToggle } from "./toggle.js";

const base = `
  :host { display: inline-block; vertical-align: middle; }
  [part="base"] { color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
  [part="label"][hidden], [part="help"][hidden] { display: none; }
  [part="label"] { margin-bottom: ${space(6)}; font-size: var(--cuttle-font-size-md); line-height: 1.4; }
  [part="help"] { margin-top: ${space(4)}; color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; line-height: 1.4; }
  [data-invalid] [part="help"] { color: var(--cuttle-color-danger-text); }
  [part="required"] { margin-inline-start: 0.25em; }
  [part="items"] { box-sizing: border-box; display: inline-flex; max-width: 100%; }
  [data-stacked] [part="items"] { display: flex; flex-direction: column; }
`;
const STEPS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

/**
 * A group of `<cuttle-toggle>`, of which one or several can be chosen.
 *
 * Slots: the choices, and `label` and `help` for texts with markup. Events: `input` and `change`.
 * Parts: `base`, `label`, `required`, `items` and `help`.
 */
export class CuttleToggleGroup extends FormControl {
  static override shadowRootOptions: ShadowRootInit = { mode: "open" };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    size: { reflect: true, useDefault: true },
    multiple: { type: Boolean },
    values: { state: true },
  };

  /** What the choice is about. */
  declare label: string;
  /** Default: `medium`. In a skinny bar that looks extra small. */
  declare size: ButtonSize;
  /** Whether several can be chosen. */
  declare multiple: boolean;
  /** The values of the chosen ones. */
  declare values: readonly string[];

  protected override readonly component = "toggle-group";
  protected override readonly componentStyles = { base, forcedColors: "" };
  #touched = false;

  constructor() {
    super();
    this.label = "";
    this.size = "medium";
    this.multiple = false;
    this.values = [];
    this.internals.role = "group";
    this.addEventListener("click", this.#clicked);
    this.addEventListener("keydown", this.#keyPressed);
  }

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "value"];
  }
  override connectedCallback(): void {
    super.connectedCallback();
    // It can have moved into a skinny bar, or out of one.
    this.requestUpdate();
  }
  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "value" && old !== value) this.value = value ?? "";
  }
  /** The value of the chosen one, or of the first one. Empty when there is none. */
  get value(): string {
    return this.values[0] ?? "";
  }
  set value(value: string) {
    this.#touched = true;
    this.values = value === "" ? [] : [value];
  }

  get #toggles(): readonly CuttleToggle[] {
    return [...this.querySelectorAll("*")].filter((element) => element instanceof CuttleToggle);
  }
  /** The values that are chosen and exist. */
  get #chosen(): readonly string[] {
    return this.#toggles.map(({ value }) => value).filter((value) => this.values.includes(value));
  }
  protected override formValue(): FormData | string | null {
    const chosen = this.#chosen;
    if (!this.multiple) return chosen[0] ?? null;
    if (!this.name || chosen.length === 0) return null;
    const data = new FormData();
    for (const value of chosen) data.append(this.name, value);
    return data;
  }
  protected override problem(): Problem | undefined {
    return this.required && this.#chosen.length === 0 ? missing("radio") : undefined;
  }
  protected override resetValue(): void {
    const value = this.getAttribute("value");
    this.values = value === null ? this.#marked : [value];
  }
  /** The ones with the attribute `selected`. */
  get #marked(): readonly string[] {
    const marked = this.#toggles.filter((toggle) => toggle.hasAttribute("selected"));
    return (this.multiple ? marked : marked.slice(-1)).map(({ value }) => value);
  }
  /** Called by the browser to bring back the value, for example after going back. */
  formStateRestoreCallback(state: unknown): void {
    if (typeof state === "string") this.value = state;
    else if (state instanceof FormData) this.values = state.getAll(this.name).map(String);
  }
  /** Focuses the chosen one, or the first. */
  override focus(options?: FocusOptions): void {
    const usable = this.#toggles.filter((toggle) => toggle.usable);
    // In a toolbar, Tab can go to something else in it.
    const reachable = usable.find((toggle) => toggle.tabIndex === 0);
    (reachable ?? usable.find((toggle) => toggle.selected) ?? usable[0])?.focus(options);
  }

  protected override render(): unknown {
    const { internals, label, shownError: error } = this;
    internals.ariaLabel = this.getAttribute("aria-label") ?? this.slotText.read("label", label);
    internals.ariaDescription = this.helpText;
    return html`<div
      part="base"
      data-size=${sizeInBar(this, this.size)}
      ?data-stacked=${isStacked(this)}
      ?data-invalid=${error !== ""}
      ?data-disabled=${this.isDisabled}
    >
      ${this.groupLabel(label)}
      <div part="items"><slot @slotchange=${this.#togglesChanged}></slot></div>
      ${this.helpArea()}
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#sync();
  }

  readonly #togglesChanged = (): void => {
    if (!this.#touched && this.values.length === 0) this.values = this.#marked;
    this.#sync();
  };
  /** Gives each choice its state. Only one of them can be reached with Tab. */
  #sync(): void {
    const toggles = this.#toggles;
    const last = toggles.length - 1;
    const size = sizeInBar(this, this.size);
    const stacked = isStacked(this);
    for (const [index, toggle] of toggles.entries()) {
      toggle.selected = this.values.includes(toggle.value);
      toggle.disabledByGroup = this.isDisabled;
      toggle.size = size;
      toggle.stacked = stacked;
      toggle.place =
        last === 0 ? "only" : index === 0 ? "start" : index === last ? "end" : "middle";
    }
    this.syncForm();
    // A toolbar has one for all that is in it.
    if (toolbarSideOf(this)) return;
    const usable = toggles.filter((toggle) => toggle.usable);
    const current = usable.find((toggle) => toggle.matches(":focus"));
    const reachable = current ?? usable.find((toggle) => toggle.selected) ?? usable[0];
    for (const toggle of toggles) toggle.tabIndex = toggle === reachable ? 0 : -1;
  }

  #choose({ value }: CuttleToggle): void {
    const chosen = this.values.includes(value);
    const others = this.multiple ? this.values.filter((one) => one !== value) : [];
    // A group that needs a choice keeps its last one.
    if (chosen && this.required && others.length === 0) return;
    this.#touched = true;
    this.values = chosen ? others : [...others, value];
    this.#sync();
    this.announce("input", "change");
  }
  readonly #clicked = (event: Event): void => {
    const toggle = this.#toggles.find((one) => event.composedPath().includes(one));
    if (!toggle?.usable) return;
    toggle.focus();
    this.#choose(toggle);
  };
  readonly #keyPressed = (event: KeyboardEvent): void => {
    const usable = this.#toggles.filter((toggle) => toggle.usable);
    const index = usable.findIndex((toggle) => toggle === event.target);
    const current = usable[index];
    if (!current || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === " " || event.key === "Enter") this.#choose(current);
    else {
      const rtl = getComputedStyle(this).direction === "rtl" && /Left|Right/.test(event.key);
      const step = (STEPS[event.key] ?? 0) * (rtl ? -1 : 1);
      const next = step && usable.at((index + step) % usable.length);
      if (!next) return;
      for (const toggle of usable) toggle.tabIndex = toggle === next ? 0 : -1;
      next.focus();
    }
    event.preventDefault();
  };
}
