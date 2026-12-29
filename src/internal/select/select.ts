/** The select: one choice, or several, from a list that opens. */
import { Field } from "../form/field.js";
import type { Problem } from "../form/form-control.js";
import { missing } from "../form/required.js";
import { fieldBase, fieldForcedColors } from "../form/styles.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { indexAfter, Typeahead } from "../popup/list-keys.js";
import { Popup } from "../popup/popup.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";
import { CuttleOption } from "./option.js";

const base = `
  ${fieldBase}
  ${popupBase}
  [part="input"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
  /* The button is as large as the box, so that a click anywhere in the box opens the list. */
  [part="input"]::after { position: absolute; inset: 0; content: ""; }
  ::slotted(cuttle-button) { position: relative; z-index: 1; }
  [part="input"][data-empty] { color: var(--cuttle-color-on-surface-muted); }
  [part="arrow"] {
    flex: none;
    width: 1.25em;
    height: 1.25em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    pointer-events: none;
  }
`;

/**
 * A select, with its choices as `<cuttle-option>`.
 *
 * Slots: the choices, and `start` for an icon. Events: `input` and `change`, and
 * `cuttle-open` and `cuttle-close` for its list.
 * Parts: those of the text field, and `popup` and `arrow`.
 */
export class CuttleSelect extends Field {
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

  protected override readonly component = "select";
  protected override readonly componentStyles = {
    base,
    forcedColors: fieldForcedColors + popupForcedColors,
  };
  readonly #typeahead = new Typeahead();
  readonly #changes = new MutationObserver(() => this.requestUpdate());
  #touched = false;
  readonly #popup = new Popup({
    host: this,
    element: () => this.shadowRoot?.querySelector<HTMLElement>('[part="popup"]') ?? null,
    anchor: () => this.shadowRoot?.querySelector('[part="control"]') ?? null,
    placement: () => ({ side: "bottom", align: "start" }),
    matchWidth: true,
    dismiss: (reason) => this.#close(reason === "escape"),
  });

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
    this.#touched = true;
    this.values = value === "" ? [] : [value];
  }

  get #options(): readonly CuttleOption[] {
    return [...this.querySelectorAll("*")].filter((element) => element instanceof CuttleOption);
  }
  get #chosen(): readonly CuttleOption[] {
    return this.#options.filter(({ value }) => this.values.includes(value));
  }
  protected override get filled(): boolean {
    return this.#chosen.length > 0 || this.open;
  }
  protected override formValue(): FormData | string | null {
    const chosen = this.#chosen.map(({ value }) => value);
    if (!this.multiple) return chosen[0] ?? null;
    if (!this.name || chosen.length === 0) return null;
    const data = new FormData();
    for (const value of chosen) data.append(this.name, value);
    return data;
  }
  protected override problem(): Problem | undefined {
    return this.required && this.#chosen.length === 0 ? missing("select") : undefined;
  }
  protected override resetValue(): void {
    const value = this.getAttribute("value");
    this.values = value === null ? this.#marked : [value];
  }
  /** The ones with the attribute `selected`. */
  get #marked(): readonly string[] {
    const marked = this.#options.filter((option) => option.hasAttribute("selected"));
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
    this.open = false;
    void this.#popup.close();
  }

  protected override control(): unknown {
    const text = this.#chosen.map(({ label }) => label).join(", ");
    return html`<button
      part="input"
      id="input"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded=${String(this.open)}
      aria-controls="list"
      aria-label=${this.hiddenLabel}
      aria-describedby="help"
      aria-required=${String(this.required)}
      aria-invalid=${String(this.shownError !== "")}
      ?data-empty=${text === ""}
      ?disabled=${this.isDisabled}
      @click=${this.#toggle}
      @keydown=${this.#triggerKey}
    >
      ${text || this.placeholder || "\u00A0"}
    </button>`;
  }
  protected override trailing(): unknown {
    return html`<svg part="arrow" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
      <div
        part="popup"
        popover="manual"
        id="list"
        role="listbox"
        aria-label=${this.label || (this.getAttribute("aria-label") ?? "")}
        aria-multiselectable=${String(this.multiple)}
        @click=${this.#optionClicked}
        @keydown=${this.#listKey}
      >
        <slot @slotchange=${this.#optionsChanged}></slot>
      </div>`;
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    for (const option of this.#options) {
      option.selected = this.values.includes(option.value);
      option.multiple = this.multiple;
      option.tabIndex = -1;
    }
    if (this.open) this.#popup.open();
  }

  readonly #optionsChanged = (): void => {
    if (!this.#touched && this.values.length === 0) this.values = this.#marked;
    this.requestUpdate();
  };

  readonly #toggle = (): void => {
    if (this.open) this.#close(true);
    else this.#open();
  };
  #open(focus?: CuttleOption): void {
    if (this.isDisabled) return;
    if (!this.open) {
      this.open = true;
      this.dispatchEvent(new CustomEvent("cuttle-open"));
    }
    const usable = this.#usable;
    void this.updateComplete.then(() =>
      (focus ?? this.#chosen.find(({ disabled }) => !disabled) ?? usable[0])?.focus(),
    );
  }
  #close(focus: boolean): void {
    if (!this.open) return;
    this.open = false;
    if (focus) this.shadowRoot?.querySelector<HTMLElement>("#input")?.focus();
    void this.#popup.close();
    this.requestUpdate();
    this.dispatchEvent(new CustomEvent("cuttle-close"));
  }
  get #usable(): readonly CuttleOption[] {
    return this.#options.filter(({ disabled }) => !disabled);
  }

  #choose(option: CuttleOption): void {
    const { value } = option;
    const chosen = this.values.includes(value);
    this.#touched = true;
    if (!this.multiple) {
      this.#close(true);
      if (chosen) return;
      this.values = [value];
    } else {
      // In the order of the list, whatever the order of choosing.
      const next = new Set(this.values);
      if (chosen) next.delete(value);
      else next.add(value);
      this.values = this.#options.filter((one) => next.has(one.value)).map((one) => one.value);
    }
    this.announce("input", "change");
  }

  readonly #optionClicked = (event: Event): void => {
    const option = this.#options.find((one) => event.composedPath().includes(one));
    if (option && !option.disabled) this.#choose(option);
  };
  /** The one that starts with what is typed. */
  #typed(key: string, current: number): CuttleOption | undefined {
    const options = this.#usable;
    const index = this.#typeahead.find(key, { texts: options.map(({ label }) => label), current });
    return index === undefined ? undefined : options[index];
  }
  readonly #triggerKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || (event.altKey && !event.key.startsWith("Arrow"))) return;
    const arrow = event.key === "ArrowDown" || event.key === "ArrowUp";
    const typed = arrow ? undefined : this.#typed(event.key, -1);
    if (!arrow && !typed) return;
    event.preventDefault();
    this.#open(typed);
  };
  readonly #listKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey) return;
    const options = this.#usable;
    const current = options.findIndex((option) => option === event.target);
    const index = indexAfter(event.key, current, options.length);
    const next = index === undefined ? this.#typed(event.key, current) : options[index];
    if (event.key === "Tab") {
      // Goes on from the select itself.
      this.#close(true);
      return;
    }
    if (next) next.focus();
    else if ((event.key === "Enter" || event.key === " ") && options[current])
      this.#choose(options[current]);
    else return;
    event.preventDefault();
  };
}
