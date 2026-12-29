/** The combobox: a field to type in that finds one choice, or several, in a list. */
import { submitImplicitly } from "../form/submit.js";
import { icon } from "../icon.js";
import { html, live, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { indexAfter } from "../popup/list-keys.js";
import { Popup } from "../popup/popup.js";
import { ChoiceField } from "../select/choice-field.js";
import type { CuttleOption } from "../select/option.js";
import { isFoundIn } from "./find.js";
import { base, forcedColors } from "./styles.js";

/** Who finds the choices: the combobox itself, or the page. */
export type ComboboxFilter = "text" | "none";
/** What the event `cuttle-search` says. */
export interface ComboboxSearchDetail {
  /** What to search for. Empty when the reader is no longer searching. */
  readonly text: string;
}

/** How long the reader stops typing before the page has to search. */
const PAUSE_MS = 250;
/** Handle a press themselves. */
const PRESSABLE = "button, a, cuttle-button, cuttle-chip";
/** The parts of a chip, for the page. */
const CHIP_PARTS = ["base", "label", "remove", "remove-icon"]
  .map((part) => `${part}: chip-${part}`)
  .join(", ");

/**
 * A field to type in that finds choices, each a `<cuttle-option>`.
 *
 * Slots: the choices, those of the text field, `empty` for what it says when nothing is found, and
 * `arrow`, `clear-icon` and `remove-icon` for other icons.
 * Events: `input` and `change` for another choice, `cuttle-search` when there is another text to
 * search for, and `cuttle-open` and `cuttle-close` for its list.
 * Parts: those of the text field, and `chips`, `chip`, `clear`, `clear-icon`, `arrow`, `popup`,
 * `empty` and `loading`, and those of a chip, such as `chip-remove`.
 */
export class CuttleCombobox extends ChoiceField {
  /** Without `delegatesFocus`, which would choose the first chip. See `focus()`. */
  static override shadowRootOptions: ShadowRootInit = { mode: "open" };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    clearable: { type: Boolean },
    filter: {},
    loading: { type: Boolean, reflect: true },
    emptyLabel: { attribute: "empty-label" },
    loadingLabel: { attribute: "loading-label" },
    clearLabel: { attribute: "clear-label" },
    removeLabel: { attribute: "remove-label" },
    resultsLabel: { attribute: "results-label" },
    addedLabel: { attribute: "added-label" },
    removedLabel: { attribute: "removed-label" },
    typed: { state: true },
    current: { state: true },
  };

  /** Whether it has a button that takes away what is chosen. */
  declare clearable: boolean;
  /** Default: `text`. With `none` it shows all choices, for a page that searches itself. */
  declare filter: ComboboxFilter;
  /** Whether the page is still getting choices. */
  declare loading: boolean;
  /** What it says when nothing is found. Default: `Nothing found`. */
  declare emptyLabel: string;
  /** Default: `Loading`. */
  declare loadingLabel: string;
  /** What the button does that clears it, for a screen reader. Default: `Clear`. */
  declare clearLabel: string;
  /** What the button of a chip does, for a screen reader. Default: `Remove`. */
  declare removeLabel: string;
  /** Goes before how many were found, for a screen reader. Default: `Results`. */
  declare resultsLabel: string;
  /** Goes before what was chosen, for a screen reader. Default: `Added`. */
  declare addedLabel: string;
  /** Goes before what was taken away, for a screen reader. Default: `Removed`. */
  declare removedLabel: string;
  /** What the reader is typing, until it is a choice or is left. */
  declare protected typed: string | undefined;
  /** Where the keyboard is in the list. */
  declare protected current: CuttleOption | undefined;

  protected override readonly component = "combobox";
  protected override readonly componentStyles = { base, forcedColors };
  /** The texts of what is chosen, for when the page takes its option away. */
  readonly #labels = new Map<string, string>();
  /** The choices that are shown. */
  #found: readonly CuttleOption[] = [];
  /** What a screen reader hears. */
  #status = "";
  /** What the page was last told to search for. */
  #searched = "";
  #pause: ReturnType<typeof setTimeout> | undefined;
  /** What the markup had chosen at the start. */
  #atStart: readonly string[] = [];
  /** An icon of the page for the chips, and the copy in each of them. */
  #removeIcon: Element | undefined;
  readonly #copies = new Map<string, Node>();
  readonly #popup = new Popup({
    host: this,
    element: () => this.shadowRoot?.querySelector<HTMLElement>('[part="popup"]') ?? null,
    anchor: () => this.shadowRoot?.querySelector('[part="control"]') ?? null,
    placement: () => ({ side: "bottom", align: "start" }),
    matchWidth: true,
    dismiss: () => this.#close(),
  });

  constructor() {
    super();
    this.clearable = false;
    this.filter = "text";
    this.loading = false;
    this.emptyLabel = "Nothing found";
    this.loadingLabel = "Loading";
    this.clearLabel = "Clear";
    this.removeLabel = "Remove";
    this.resultsLabel = "Results";
    this.addedLabel = "Added";
    this.removedLabel = "Removed";
    this.typed = undefined;
    this.current = undefined;
    this.addEventListener("click", this.#clicked);
    this.addEventListener("focusout", this.#left);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.#pause);
    this.open = false;
    void this.#popup.close();
  }

  /** Puts the focus on the text. */
  override focus(options?: FocusOptions): void {
    this.#input?.focus(options);
  }

  /** What is chosen stays so when its option is gone, because a search brings others. */
  protected override get sent(): readonly string[] {
    return this.multiple ? this.values : this.values.slice(0, 1);
  }
  protected override get filled(): boolean {
    return this.values.length > 0 || this.open || Boolean(this.typed);
  }
  protected override resetValue(): void {
    super.resetValue();
    if (!this.hasAttribute("value") && this.values.length === 0) this.values = this.#atStart;
    this.typed = undefined;
  }
  get #input(): HTMLInputElement | null {
    return this.shadowRoot?.querySelector<HTMLInputElement>("#input") ?? null;
  }
  get #usable(): readonly CuttleOption[] {
    return this.#found.filter(({ disabled }) => !disabled);
  }
  #labelOf(value: string): string {
    return this.#labels.get(value) ?? value;
  }
  /** Whether nothing is found, and not only because the page has no choices yet. */
  get #isEmpty(): boolean {
    const isSearching = Boolean(this.typed) || this.filter === "text";
    return this.#found.length === 0 && !this.loading && isSearching;
  }
  get #isListShown(): boolean {
    return this.open && (this.#found.length > 0 || this.loading || this.#isEmpty);
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    const { options, typed } = this;
    if (!this.isTouched && this.#atStart.length === 0) this.#atStart = this.values;
    const wanted = this.filter === "text" ? (typed ?? "") : "";
    this.#found = options.filter((option) => {
      const { label, value } = option;
      if (this.values.includes(value)) this.#labels.set(value, label);
      const isFound = isFoundIn(label, wanted);
      option.toggleAttribute("data-filtered", !isFound);
      return isFound;
    });
    const usable = this.#usable;
    if (!this.open) this.current = undefined;
    else if (changed.has("typed") || !this.current || !usable.includes(this.current)) {
      // Enter then takes the best one. Without a text, only the arrows choose where to be.
      const stays = this.current && usable.includes(this.current) && !typed;
      if (!stays) this.current = typed ? usable[0] : undefined;
    }
    if (this.open && typed) this.#status = this.#progress();
  }
  /** What there is to choose now. */
  #progress(): string {
    if (this.loading) return this.loadingLabel;
    return this.#isEmpty ? this.emptyLabel : `${this.resultsLabel}: ${this.#found.length}`;
  }

  protected override control(): unknown {
    const { multiple, typed, values } = this;
    const chips = multiple ? values.map((value) => this.#chip(value)) : nothing;
    const isFilled = multiple && values.length > 0;
    return html`<div part="chips" ?data-filled=${isFilled} ?data-open=${this.#isListShown}>
        ${chips}
        <input
          part="input"
          id="input"
          type="text"
          role="combobox"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          aria-autocomplete="list"
          aria-expanded=${String(this.#isListShown)}
          aria-controls="list"
          aria-label=${this.hiddenLabel}
          aria-describedby="help chosen"
          aria-required=${String(this.required)}
          aria-invalid=${String(this.shownError !== "")}
          placeholder=${isFilled ? "" : this.placeholder}
          .value=${live(
            typed ??
              (multiple
                ? ""
                : values
                    .slice(0, 1)
                    .map((one) => this.#labelOf(one))
                    .join("")),
          )}
          ?disabled=${this.isDisabled}
          @input=${this.#typing}
          @keydown=${this.#keyPressed}
        />
      </div>
      <span id="chosen" hidden
        >${multiple ? values.map((value) => this.#labelOf(value)).join(", ") : ""}</span
      >`;
  }
  #chip(value: string): unknown {
    return html`<cuttle-chip
      part="chip"
      exportparts=${CHIP_PARTS}
      tabindex="-1"
      size=${this.size === "large" ? "medium" : "small"}
      removable
      .removeLabel=${this.removeLabel}
      .disabled=${this.isDisabled}
      @cuttle-remove=${(event: Event) => this.#chipRemoved(event, value)}
      @keydown=${this.#chipKey}
      >${this.#labelOf(value)}${this.#copyOfIcon(value)}</cuttle-chip
    >`;
  }
  /** Always the same one, because a new one under the mouse would lose the click. */
  #copyOfIcon(value: string): unknown {
    if (!this.#removeIcon) return nothing;
    const copy = this.#copies.get(value) ?? this.#removeIcon.cloneNode(true);
    this.#copies.set(value, copy);
    return copy;
  }
  protected override trailing(): unknown {
    const canClear = this.clearable && this.values.length > 0 && !this.isDisabled;
    return html`${
        canClear
          ? html`<button
              part="clear"
              type="button"
              aria-label=${this.clearLabel}
              @click=${this.#clear}
            >
              ${icon("clear-icon", "M6 6l12 12M18 6L6 18")}
            </button>`
          : nothing
      }${icon("arrow", "M6 9l6 6 6-6")}
      <slot name="remove-icon" hidden @slotchange=${this.#iconChanged}></slot>
      <div part="popup" popover="manual" @mousedown=${keepFocus} @click=${this.#optionClicked}>
        <div
          id="list"
          role="listbox"
          aria-label=${this.labelText || (this.getAttribute("aria-label") ?? "")}
          aria-multiselectable=${String(this.multiple)}
          aria-busy=${String(this.loading)}
        >
          <slot @slotchange=${this.optionsChanged}></slot>
        </div>
        <div part="empty" ?hidden=${!this.#isEmpty}>
          <slot name="empty">${this.emptyLabel}</slot>
        </div>
        <div part="loading" ?hidden=${!this.loading}>${this.loadingLabel}</div>
      </div>
      <div class="status" role="status">${this.#status}</div>`;
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const { current } = this;
    for (const option of this.options) {
      option.selected = this.values.includes(option.value);
      option.multiple = this.multiple;
      option.current = option === current;
    }
    // The options are outside the shadow root, where an id cannot point.
    const input = this.#input;
    if (input) input.ariaActiveDescendantElement = current ?? null;
    if (!this.#isListShown) void this.#popup.close();
    else if (this.#popup.isOpen) this.#popup.position();
    else this.#popup.open();
    if (current && changed.has("current"))
      void current.updateComplete.then(() => this.#show(current));
  }
  /** Scrolls only the list, and not the page. */
  #show(option: CuttleOption): void {
    const popup = this.shadowRoot?.querySelector('[part="popup"]');
    if (!popup || !this.#popup.isOpen) return;
    const [box, one] = [popup.getBoundingClientRect(), option.getBoundingClientRect()];
    if (one.top < box.top) popup.scrollTop -= box.top - one.top;
    else if (one.bottom > box.bottom) popup.scrollTop += one.bottom - box.bottom;
  }

  /** Another text to search for. */
  #type(text: string | undefined): void {
    this.typed = text;
    clearTimeout(this.#pause);
    const wanted = (text ?? "").trim();
    if (wanted === this.#searched) return;
    this.#pause = setTimeout(() => {
      this.#searched = wanted;
      const detail: ComboboxSearchDetail = { text: wanted };
      this.dispatchEvent(new CustomEvent("cuttle-search", { detail }));
    }, PAUSE_MS);
  }
  readonly #typing = (event: Event): void => {
    // The page gets this event for another choice, and not for each letter.
    event.stopPropagation();
    this.#type((event.target as HTMLInputElement).value);
    this.#open();
  };

  #open(): void {
    if (this.open || this.isDisabled) return;
    this.open = true;
    this.dispatchEvent(new CustomEvent("cuttle-open"));
  }
  #close(): void {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new CustomEvent("cuttle-close"));
  }
  /** Leaves the text: what is typed is not a choice, but no text at all means no choice. */
  #settle(): void {
    const { typed } = this;
    if (typed === undefined) return;
    this.#type(undefined);
    if (!this.multiple && typed.trim() === "" && this.values.length > 0) this.#set([]);
  }
  #set(values: readonly string[]): void {
    this.isTouched = true;
    this.values = values;
    this.announce("input", "change");
  }
  #choose({ value, label }: CuttleOption): void {
    this.#labels.set(value, label);
    const wasChosen = this.values.includes(value);
    this.#type(undefined);
    if (this.multiple) {
      if (wasChosen) this.#remove(value);
      else {
        this.#status = `${this.addedLabel}: ${label}`;
        this.#set([...this.values, value]);
      }
      return;
    }
    this.#close();
    if (!wasChosen) this.#set([value]);
  }
  #remove(value: string): void {
    this.#status = `${this.removedLabel}: ${this.#labelOf(value)}`;
    this.#set(this.values.filter((one) => one !== value));
  }

  readonly #optionClicked = (event: Event): void => {
    const option = this.#usable.find((one) => event.composedPath().includes(one));
    if (option) this.#choose(option);
  };
  readonly #clear = (): void => {
    this.#type(undefined);
    this.#status = `${this.removedLabel}: ${this.values.map((one) => this.#labelOf(one)).join(", ")}`;
    this.#set([]);
    this.#input?.focus();
  };
  /** A press anywhere in the box, except on what has a press of its own. */
  readonly #clicked = (event: Event): void => {
    const path = event.composedPath();
    const box = this.#popup.isOpen || !this.isDisabled ? path.findIndex(isControl) : -1;
    if (box === -1) return;
    const inner = path.slice(0, box).filter((one) => one instanceof Element);
    if (inner.some((one) => one.matches(`${PRESSABLE}, [part="popup"]`))) return;
    const input = this.#input;
    if (this.open && !inner.some((one) => one === input)) this.#close();
    else if (!this.open) {
      // So that typing replaces the last choice.
      if (this.typed === undefined) input?.select();
      this.#open();
    }
  };
  readonly #left = (): void => {
    // Another window is not another field.
    if (!document.hasFocus()) return;
    this.#close();
    this.#settle();
  };

  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.isComposing || event.ctrlKey || event.metaKey) return;
    const { key } = event;
    if (key === "ArrowDown" || key === "ArrowUp") this.#arrow(event);
    else if (key === "Enter") this.#enter(event);
    else if (key === "Escape") {
      if (!this.open && this.typed === undefined) return;
      // A dialog around it stays open.
      event.preventDefault();
      this.#close();
      this.#type(undefined);
    } else if (key === "Backspace" || key === this.#towardChips) {
      const { selectionStart, selectionEnd, value } = event.target as HTMLInputElement;
      const isAtStart = selectionStart === 0 && selectionEnd === 0;
      if (!isAtStart || (key === "Backspace" && value !== "") || !this.#focusChip(-1)) return;
      event.preventDefault();
    }
  };
  #arrow(event: KeyboardEvent): void {
    event.preventDefault();
    const { key, altKey } = event;
    if (altKey) {
      if (key === "ArrowDown") this.#open();
      else this.#close();
      return;
    }
    const usable = this.#usable;
    if (this.open && this.current) {
      const next = indexAfter(key, usable.indexOf(this.current), usable.length);
      this.current = usable[next ?? 0];
      return;
    }
    this.#open();
    this.current =
      usable.find(({ value }) => this.values.includes(value)) ??
      usable.at(key === "ArrowDown" ? 0 : -1);
  }
  #enter(event: KeyboardEvent): void {
    if (this.open) {
      event.preventDefault();
      if (this.current) this.#choose(this.current);
      return;
    }
    this.#settle();
    const { form } = this;
    if (!form) return;
    // Other listeners can cancel the key.
    setTimeout(() => {
      if (!event.defaultPrevented) submitImplicitly(form);
    });
  }

  get #towardChips(): string {
    return this.matches(":dir(rtl)") ? "ArrowRight" : "ArrowLeft";
  }
  get #chips(): readonly HTMLElement[] {
    return [...(this.shadowRoot?.querySelectorAll<HTMLElement>('[part="chip"]') ?? [])];
  }
  #focusChip(index: number): boolean {
    const chip = this.#chips.at(index);
    chip?.focus();
    return chip !== undefined;
  }
  readonly #chipKey = (event: KeyboardEvent): void => {
    const chips = this.#chips;
    const index = chips.indexOf(event.currentTarget as HTMLElement);
    const { key } = event;
    if (key === "Backspace" || key === "Delete") this.#removeAt(index);
    else if (key === this.#towardChips) this.#focusChip(Math.max(0, index - 1));
    else if (key === "ArrowLeft" || key === "ArrowRight") {
      if (index + 1 === chips.length) this.#input?.focus();
      else this.#focusChip(index + 1);
    } else return;
    event.preventDefault();
  };
  #chipRemoved(event: Event, value: string): void {
    // It is this component that takes the chip away.
    event.preventDefault();
    this.#removeAt(this.values.indexOf(value));
  }
  /** The focus goes to the next one, or to the text. */
  #removeAt(index: number): void {
    const value = this.values[index];
    if (value === undefined || this.isDisabled) return;
    this.#remove(value);
    void this.updateComplete.then(() => {
      if (index >= this.values.length || !this.#focusChip(index)) this.#input?.focus();
    });
  }
  readonly #iconChanged = (event: Event): void => {
    // Each chip needs its own copy, and only one element can be in a slot.
    this.#removeIcon = (event.target as HTMLSlotElement).assignedElements()[0];
    this.#copies.clear();
    this.requestUpdate();
  };
}

const isControl = (target: EventTarget): boolean =>
  target instanceof Element && target.matches('[part="control"]');
/** A press in the list must not take the focus from the text. */
const keepFocus = (event: Event): void => event.preventDefault();
