/** The select: one choice, or several, from a list that opens. */
import { icon } from "../icon.js";
import { fieldBase, fieldForcedColors } from "../form/styles.js";
import { html } from "../lit.js";
import { indexAfter, Typeahead } from "../popup/list-keys.js";
import { Popup } from "../popup/popup.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";
import { ChoiceField } from "./choice-field.js";
import type { CuttleOption } from "./option.js";

const base = `
  ${fieldBase}
  ${popupBase}
  [part="input"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
  /* The button is as large as the box, so that a click anywhere in the box opens the list. */
  [part="input"]::after { position: absolute; inset: 0; content: ""; }
  ::slotted(cuttle-button) { position: relative; z-index: 1; }
  [part="input"][data-empty] { color: var(--cuttle-color-on-surface-muted); }
  [part="arrow"] {
    pointer-events: none;
  }
`;

/**
 * A select, with its choices as `<cuttle-option>`.
 *
 * Slots: the choices, those of the text field, and `arrow` for another icon. Events: `input` and `change`, and
 * `cuttle-open` and `cuttle-close` for its list.
 * Parts: those of the text field, and `popup` and `arrow`.
 */
export class CuttleSelect extends ChoiceField {
  protected override readonly component = "select";
  protected override readonly componentStyles = {
    base,
    forcedColors: fieldForcedColors + popupForcedColors,
  };
  readonly #typeahead = new Typeahead();
  readonly #popup = new Popup({
    host: this,
    element: () => this.shadowRoot?.querySelector<HTMLElement>('[part="popup"]') ?? null,
    anchor: () => this.shadowRoot?.querySelector('[part="control"]') ?? null,
    placement: () => ({ side: "bottom", align: "start" }),
    matchWidth: true,
    dismiss: (reason) => this.#close(reason === "escape"),
  });

  protected override get filled(): boolean {
    return this.chosen.length > 0 || this.open;
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.open = false;
    void this.#popup.close();
  }

  protected override control(): unknown {
    const text = this.chosen.map(({ label }) => label).join(", ");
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
    return html`${icon("arrow", "M6 9l6 6 6-6")}
      <div
        part="popup"
        popover="manual"
        id="list"
        role="listbox"
        aria-label=${this.labelText || (this.getAttribute("aria-label") ?? "")}
        aria-multiselectable=${String(this.multiple)}
        @click=${this.#optionClicked}
        @keydown=${this.#listKey}
      >
        <slot @slotchange=${this.optionsChanged}></slot>
      </div>`;
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    for (const option of this.options) {
      option.selected = this.values.includes(option.value);
      option.multiple = this.multiple;
      option.tabIndex = -1;
    }
    if (this.open) this.#popup.open();
  }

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
      (focus ?? this.chosen.find(({ disabled }) => !disabled) ?? usable[0])?.focus(),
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
    return this.options.filter(({ disabled }) => !disabled);
  }

  #choose(option: CuttleOption): void {
    const { value } = option;
    const chosen = this.values.includes(value);
    this.isTouched = true;
    if (!this.multiple) {
      this.#close(true);
      if (chosen) return;
      this.values = [value];
    } else {
      // In the order of the list, whatever the order of choosing.
      const next = new Set(this.values);
      if (chosen) next.delete(value);
      else next.add(value);
      this.values = this.options.filter((one) => next.has(one.value)).map((one) => one.value);
    }
    this.announce("input", "change");
  }

  readonly #optionClicked = (event: Event): void => {
    const option = this.options.find((one) => event.composedPath().includes(one));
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
