/** The date range picker: a first and a last day to type, or to choose from a calendar. */
import { CALENDAR_ICONS } from "../calendar/calendar-base.js";
import { dayPattern, isDay, readDay, writeDay } from "../calendar/dates.js";
import type { Problem } from "../form/form-control.js";
import { submitImplicitly } from "../form/submit.js";
import { svg } from "../icon.js";
import { html, live } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import { PopupField, pickerBase, pickerForcedColors } from "../picker/popup-field.js";
import { space } from "../css.js";
import { CuttleDateShortcut } from "./date-shortcut.js";
import { dayFrom, isLengthAllowed, writeLengths } from "./period.js";
import type { Lengths } from "./period.js";
import type { CuttleRangeCalendar } from "./range-calendar.js";

/** The parts of the calendar, as `calendar-day` and so on. */
const CALENDAR_PARTS =
  `header title arrow step previous next previous-icon next-icon month month-name
  weekday day day-selected day-start day-end day-between day-today years year year-selected`
    .split(/\s+/)
    .map((part) => `${part}: calendar-${part}`)
    .join(", ");
/** How wide the window has to be, in pixels. */
const WIDTHS = {
  /** For shortcuts beside the calendar, and not above it. */
  beside: 500,
  /** For two months. */
  months: 640,
  /** For two months with shortcuts beside them. */
  both: 800,
} as const;
const FLAGS = ["rangeOverflow", "rangeUnderflow", "valueMissing"] as const;

const base = `
  ${pickerBase}
  [part="popup"] { width: max-content; max-width: calc(100vw - 16px); }
  .texts { display: flex; flex: 1 1 auto; align-items: center; gap: ${space(8)}; min-width: 0; }
  [part~="input"] { flex: 1 1 0; }
  [part="separator"] { flex: none; color: var(--cuttle-color-on-surface-muted); }
  .panel { display: flex; flex-direction: column; }
  [part="shortcuts"] {
    display: flex;
    flex-wrap: wrap;
    gap: ${space(4)};
    padding: ${space(8)};
    border-bottom: 1px solid var(--cuttle-color-border);
  }
  [part="shortcuts"][hidden] { display: none; }
  [data-beside] { flex-direction: row; }
  [data-beside] [part="shortcuts"] {
    flex: none;
    flex-flow: column;
    border-bottom: 0;
    border-inline-end: 1px solid var(--cuttle-color-border);
  }
  /* The icons that the page gives, on their way to the calendar. */
  cuttle-range-calendar svg, cuttle-range-calendar ::slotted(*) { display: block; width: 100%; height: 100%; }
`;

/** One of the two texts. */
type Side = 0 | 1;
const PROPERTIES = ["value", "end"] as const;

/**
 * A date range picker. Its days are always such as `2026-12-31`, and it shows them as people write
 * them in their language.
 *
 * Slots: `<cuttle-date-shortcut>` elements, those of the text field and of the calendar, and
 * `toggle-icon`. Events: `input` and `change`, when there is another period or none, and
 * `cuttle-open` and `cuttle-close` for its popup.
 * Parts: those of the date picker, and `input-start`, `input-end`, `separator`, `shortcuts`, and
 * more of the calendar, such as `calendar-day-start` and `calendar-day-between`.
 */
export class CuttleDateRangePicker extends PopupField {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    end: {},
    min: {},
    max: {},
    locale: {},
    endName: { attribute: "end-name" },
    minDays: { type: Number, attribute: "min-days" },
    maxDays: { type: Number, attribute: "max-days" },
    startLabel: { attribute: "start-label" },
    endLabel: { attribute: "end-label" },
    chooseEndLabel: { attribute: "choose-end-label" },
    shortcutsLabel: { attribute: "shortcuts-label" },
    orderError: { attribute: "order-error" },
    lengthError: { attribute: "length-error" },
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    yearLabel: { attribute: "year-label" },
    texts: { state: true },
  };

  /** The first day, such as `2026-12-24`. The attribute is what a reset goes back to. */
  declare value: string;
  /** The last day. */
  declare end: string;
  /** The first day that is allowed. */
  declare min: string;
  /** The last day that is allowed. */
  declare max: string;
  /** The language, such as `en-GB`. Default: that of the page. */
  declare locale: string;
  /** The name of the last day in a form. Default: that of `name`. */
  declare endName: string;
  /** The least number of days, with the first and the last one. */
  declare minDays: number | undefined;
  /** The greatest number of days. */
  declare maxDays: number | undefined;
  /** The name of the first text, for a screen reader. Default: `From`. */
  declare startLabel: string;
  /** The name of the last text, for a screen reader. Default: `To`. */
  declare endLabel: string;
  /** What a screen reader hears after the first day. Default: `Choose the last day`. */
  declare chooseEndLabel: string;
  /** The name of the list of shortcuts, for a screen reader. Default: `Shortcuts`. */
  declare shortcutsLabel: string;
  /** The problem when the last day is before the first. */
  declare orderError: string;
  /** The problem when it is too short or too long. The lengths that are allowed follow it. */
  declare lengthError: string;
  /** The name of the button to the month before. Default: `Previous month`. */
  declare previousLabel: string;
  /** The name of the button to the month after. Default: `Next month`. */
  declare nextLabel: string;
  /** What the button with the year does, for a screen reader. Default: `Choose a year`. */
  declare yearLabel: string;
  /** What is in the two texts, which can be something that is not a day. */
  declare protected texts: readonly [string, string];

  protected override readonly component = "date-range-picker";
  protected override readonly componentStyles = { base, forcedColors: pickerForcedColors };
  protected override readonly icon = "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4";
  readonly #checker = document.createElement("input");
  /** Not in the styles, so that the shortcuts and the months always agree. */
  readonly #isWide = {
    beside: matchMedia(`(min-width: ${WIDTHS.beside}px)`),
    months: matchMedia(`(min-width: ${WIDTHS.months}px)`),
    both: matchMedia(`(min-width: ${WIDTHS.both}px)`),
  };
  /** A text that was typed and is not a day. */
  readonly #kept: [string, string] = ["", ""];

  constructor() {
    super();
    this.value = "";
    this.end = "";
    this.min = "";
    this.max = "";
    this.locale = "";
    this.endName = "";
    this.openLabel = "Choose a period";
    this.formatError = "Write a date like this";
    this.startLabel = "From";
    this.endLabel = "To";
    this.chooseEndLabel = "Choose the last day";
    this.shortcutsLabel = "Shortcuts";
    this.orderError = "The last day is before the first";
    this.lengthError = "Not this number of days. Allowed";
    this.previousLabel = "Previous month";
    this.nextLabel = "Next month";
    this.yearLabel = "Choose a year";
    this.texts = ["", ""];
    this.#checker.type = "date";
    this.addEventListener("focusout", this.#left);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    for (const query of Object.values(this.#isWide))
      query.addEventListener("change", this.#resized);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const query of Object.values(this.#isWide))
      query.removeEventListener("change", this.#resized);
  }
  readonly #resized = (): void => this.requestUpdate();

  protected get language(): string {
    return languageOf(this, this.locale);
  }
  get #isComplete(): boolean {
    return this.value !== "" && this.end !== "";
  }
  get #lengths(): Lengths {
    return { min: this.minDays, max: this.maxDays };
  }
  get #shortcuts(): readonly CuttleDateShortcut[] {
    return [...this.children].filter((one) => one instanceof CuttleDateShortcut);
  }
  protected override get filled(): boolean {
    return [...this.texts, this.value, this.end].some((text) => text !== "") || this.open;
  }

  protected override formValue(): FormData | null {
    if (!this.name || !this.#isComplete) return null;
    const data = new FormData();
    data.append(this.name, this.value);
    data.append(this.endName || this.name, this.end);
    return data;
  }
  protected override problem(): Problem | undefined {
    const { value, end, texts } = this;
    const days = [value, end];
    if (days.some((day, side) => day === "" && texts[side]?.trim()))
      return {
        flags: { badInput: true },
        message: `${this.formatError}: ${dayPattern(this.language)}`,
      };
    if (!value && !end && !this.required) return undefined;
    const checker = this.#checker;
    // Half a period is not a value.
    checker.required = true;
    checker.min = this.min;
    checker.max = this.max;
    for (const day of days) {
      checker.value = day;
      const flags = FLAGS.filter((flag) => checker.validity[flag]).map((flag) => [flag, true]);
      if (flags.length > 0)
        return {
          flags: Object.fromEntries(flags),
          message: checker.validationMessage || this.formatError,
        };
    }
    if (end < value) return { flags: { rangeUnderflow: true }, message: this.orderError };
    return isLengthAllowed(value, end, this.#lengths)
      ? undefined
      : {
          flags: { customError: true },
          message: `${this.lengthError}: ${writeLengths(this.#lengths)}`,
        };
  }
  protected override resetValue(): void {
    this.#kept.fill("");
    this.value = this.getAttribute("value") ?? "";
    this.end = this.getAttribute("end") ?? "";
    this.texts = [this.#write(this.value), this.#write(this.end)];
  }
  /** Called by the browser to bring back the value, for example after going back. */
  formStateRestoreCallback(state: unknown): void {
    if (!(state instanceof FormData)) return;
    const [value = "", end = ""] = [...state.values()].map(String);
    this.value = value;
    this.end = end;
  }

  #write(day: string): string {
    return isDay(day) ? writeDay(day, this.language) : day;
  }
  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    const texts = PROPERTIES.map((property, side) => {
      const [day, text] = [this[property], this.texts[side] ?? ""];
      if (day !== "" && (changed.has(property) || changed.has("locale"))) return this.#write(day);
      // What is typed stays while it does not stand for a day.
      return changed.get(property) ? (this.#kept[side] ?? "") : text;
    });
    this.#kept.fill("");
    if (texts.some((text, side) => text !== this.texts[side]))
      this.texts = [texts[0] ?? "", texts[1] ?? ""];
    for (const shortcut of this.#shortcuts) {
      const [first, last] = [dayFrom(shortcut.value), dayFrom(shortcut.end)];
      shortcut.selected = this.#isComplete && first === this.value && last === this.end;
      shortcut.usable = this.#isAllowed(first, last);
    }
  }
  #isAllowed(first: string, last: string): boolean {
    if (!first || !last || last < first) return false;
    if ((this.min && first < this.min) || (this.max && last > this.max)) return false;
    return isLengthAllowed(first, last, this.#lengths);
  }

  protected override control(): unknown {
    const name = this.labelText || (this.getAttribute("aria-label") ?? "");
    const text = (side: Side, id: string, part: string, label: string): unknown =>
      html`<input
        part="input ${part}"
        id=${id}
        type="text"
        autocomplete="off"
        .value=${live(this.texts[side])}
        placeholder=${this.placeholder || dayPattern(this.language)}
        ?disabled=${this.isDisabled}
        ?required=${this.required}
        aria-label=${[name, label].filter(Boolean).join(", ")}
        aria-describedby="help"
        aria-invalid=${String(this.shownError !== "")}
        @input=${(event: Event) => this.#typed(event, side)}
        @change=${(event: Event) => this.#changed(event, side)}
        @keydown=${(event: KeyboardEvent) => this.#keyPressed(event, side)}
      />`;
    return html`<div class="texts" role="group" aria-label=${name}>
      ${text(0, "input", "input-start", this.startLabel)}
      <span part="separator" aria-hidden="true">–</span>
      ${text(1, "input-end", "input-end", this.endLabel)}
    </div>`;
  }
  protected override picker(): unknown {
    const hasShortcuts = this.#shortcuts.length > 0;
    const { beside, months, both } = this.#isWide;
    const isWide = hasShortcuts ? both.matches : months.matches;
    return html`<div class="panel" ?data-beside=${beside.matches}>
      <div
        part="shortcuts"
        role="group"
        aria-label=${this.shortcutsLabel}
        ?hidden=${!hasShortcuts}
        @click=${this.#shortcutPressed}
      >
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
      <cuttle-range-calendar
        part="calendar"
        exportparts=${CALENDAR_PARTS}
        .value=${this.value}
        .end=${this.end}
        .min=${this.min}
        .max=${this.max}
        .minDays=${this.minDays}
        .maxDays=${this.maxDays}
        .months=${isWide ? 2 : 1}
        .locale=${this.language}
        .startLabel=${this.startLabel}
        .endLabel=${this.endLabel}
        .chooseEndLabel=${this.chooseEndLabel}
        .previousLabel=${this.previousLabel}
        .nextLabel=${this.nextLabel}
        .yearLabel=${this.yearLabel}
        @change=${this.#chosen}
        >${Object.entries(CALENDAR_ICONS).map(
          ([name, path]) => html`<slot name=${name} slot=${name}>${svg(path)}</slot>`,
        )}</cuttle-range-calendar
      >
    </div>`;
  }
  protected override focusPicker(): void {
    this.shadowRoot?.querySelector<CuttleRangeCalendar>("cuttle-range-calendar")?.focus();
  }
  /** The shortcuts are in the popup too, but not in its shadow root. */
  protected override isInPicker(node: Node): boolean {
    return super.isInPicker(node) || this.#shortcuts.some((one) => one === node);
  }

  #set(value: string, end: string): void {
    const wasComplete = this.#isComplete;
    const isOther = value !== this.value || end !== this.end;
    this.value = value;
    this.end = end;
    // Half a period is not something that the page can use.
    if (isOther && (wasComplete || this.#isComplete)) this.announce("input", "change");
  }
  readonly #chosen = (event: Event): void => {
    event.stopPropagation();
    const { value, end } = event.target as CuttleRangeCalendar;
    this.#set(value, end);
    this.closePicker(true);
  };
  readonly #shortcutPressed = (event: Event): void => {
    const shortcut = this.#shortcuts.find((one) => event.composedPath().includes(one));
    if (!shortcut?.usable) return;
    this.#set(dayFrom(shortcut.value), dayFrom(shortcut.end));
    this.closePicker(true);
  };

  /** The page hears about it when it is complete: half a date is not a value. */
  #typed(event: Event, side: Side): void {
    event.stopPropagation();
    const { value } = event.target as HTMLInputElement;
    this.texts = side === 0 ? [value, this.texts[1]] : [this.texts[0], value];
  }
  #changed(event: Event, side: Side): void {
    event.stopPropagation();
    this.#commit(side);
  }
  #commit(side: Side): void {
    const text = this.texts[side].trim();
    const day = text === "" ? "" : (readDay(text, this.language) ?? "");
    this.#kept[side] = day === "" ? text : "";
    // The same day can be written in another way.
    const written = day === "" ? text : this.#write(day);
    this.texts = side === 0 ? [written, this.texts[1]] : [this.texts[0], written];
    if (side === 0) this.#set(day, this.end);
    else this.#set(this.value, day);
    if (day === "" && text !== "") this.problemShown = true;
  }
  #keyPressed(event: KeyboardEvent, side: Side): void {
    if (event.key === "ArrowDown" && event.altKey) {
      event.preventDefault();
      this.#commit(side);
      this.togglePicker();
      return;
    }
    if (event.key !== "Enter" || event.isComposing) return;
    this.#commit(side);
    const { form } = this;
    // Other listeners can cancel the key.
    setTimeout(() => {
      if (form && !event.defaultPrevented) submitImplicitly(form);
    });
  }
  /** The reader has had a chance to fill in both. */
  readonly #left = (event: FocusEvent): void => {
    if (this.contains(event.relatedTarget as Node | null)) return;
    if (this.texts.some((text) => text !== "")) this.problemShown = true;
  };
}
