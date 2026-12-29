/** The base of the fields that choose from `<cuttle-option>` elements: the select and the combobox. */
import { Field } from "../form/field.js";
import type { Problem } from "../form/form-control.js";
import { missing } from "../form/required.js";
import type { PropertyOptions } from "../lit.js";
import { CuttleOption } from "./option.js";

/** Knows the choices, which of them are chosen, and what a form gets. */
export abstract class ChoiceField extends Field {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    multiple: { type: Boolean, reflect: true },
    values: { state: true },
    open: { state: true },
  };

  /** Whether several can be chosen. */
  declare multiple: boolean;
  /** The values of the chosen ones. */
  declare values: readonly string[];
  /** Whether the list is open. */
  declare open: boolean;

  /** Whether the page or the reader has chosen, so that the markup no longer decides. */
  protected isTouched = false;
  readonly #changes = new MutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    this.multiple = false;
    this.values = [];
    this.open = false;
  }

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "value"];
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
    this.isTouched = true;
    this.values = value === "" ? [] : [value];
  }

  protected get options(): readonly CuttleOption[] {
    return [...this.querySelectorAll("*")].filter((element) => element instanceof CuttleOption);
  }
  protected get chosen(): readonly CuttleOption[] {
    return this.options.filter(({ value }) => this.values.includes(value));
  }
  /** The values that count. */
  protected get sent(): readonly string[] {
    return this.chosen.map(({ value }) => value);
  }
  protected override formValue(): FormData | string | null {
    const { sent } = this;
    if (!this.multiple) return sent[0] ?? null;
    if (!this.name || sent.length === 0) return null;
    const data = new FormData();
    for (const value of sent) data.append(this.name, value);
    return data;
  }
  protected override problem(): Problem | undefined {
    return this.required && this.sent.length === 0 ? missing("select") : undefined;
  }
  protected override resetValue(): void {
    const value = this.getAttribute("value");
    this.values = value === null ? this.marked : [value];
  }
  /** The ones with the attribute `selected`. */
  protected get marked(): readonly string[] {
    const marked = this.options.filter((option) => option.hasAttribute("selected"));
    return (this.multiple ? marked : marked.slice(-1)).map(({ value }) => value);
  }
  /** Called by the browser to bring back the value, for example after going back. */
  formStateRestoreCallback(state: unknown): void {
    if (typeof state === "string") this.value = state;
    else if (state instanceof FormData) this.values = state.getAll(this.name).map(String);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#changes.observe(this, { childList: true, subtree: true, characterData: true });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#changes.disconnect();
  }

  /** For the `slotchange` event of the slot with the choices. */
  protected readonly optionsChanged = (): void => {
    if (!this.isTouched && this.values.length === 0) this.values = this.marked;
    this.requestUpdate();
  };
}
