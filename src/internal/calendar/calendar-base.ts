/** The base of the calendar, and of the one for a period: months, years and the keyboard. */
import { icon } from "../icon.js";
import { space } from "../css.js";
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import {
  addDays,
  addMonths,
  clampDay,
  dayFormat,
  firstDayOf,
  formatDay,
  partsOf,
  today,
  weekdayOf,
  weeksOf,
} from "./dates.js";

/** Before the theme. */
export const calendarBase = `
  :host { display: inline-block; }
  [part="base"] {
    --_cell: 36px;
    box-sizing: border-box;
    width: max-content;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.4;
  }
  button {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  button:disabled { cursor: default; }
  button:focus-visible {
    z-index: 1;
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: 0;
  }
  [part="header"] { display: flex; align-items: center; }
  [part="title"] { gap: ${space(4)}; margin-inline-end: auto; }
  .month { display: inline-block; }
  .month::first-letter { text-transform: uppercase; }
  [part="arrow"] { transition: rotate var(--cuttle-duration-fast); }
  [aria-expanded="true"] [part="arrow"] { rotate: 180deg; }
  [part~="step"] { width: var(--_cell); height: var(--_cell); }
  [part~="step"] .icon:dir(rtl) { transform: scaleX(-1); }
  table { border-collapse: collapse; }
  th, td { padding: 0; text-align: center; }
  [part="weekday"] {
    width: var(--_cell);
    height: var(--_cell);
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.75rem;
    font-weight: 400;
  }
  [part~="day"] { width: var(--_cell); height: var(--_cell); border-radius: 50%; font-variant-numeric: tabular-nums; }
  .months { display: flex; gap: ${space(16)}; }
  [part="month-name"] { padding-top: ${space(8)}; font-weight: 500; text-align: center; }
  /* A period is a band behind its days. It starts and ends in the middle of a day. */
  td[data-band] {
    --_band: var(--cuttle-color-primary-soft);
    --_from: 0%;
    --_to: 100%;
    background: linear-gradient(to right, transparent var(--_from), var(--_band) var(--_from) var(--_to), transparent var(--_to)) content-box;
  }
  td:is([data-band="start"]:dir(ltr), [data-band="end"]:dir(rtl)) { --_from: 50%; }
  td:is([data-band="end"]:dir(ltr), [data-band="start"]:dir(rtl)) { --_to: 50%; }
  [data-between] { color: var(--cuttle-color-on-primary-soft); }
  [part="years"] {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: ${space(4)};
    width: calc(7 * var(--_cell));
    height: calc(7 * var(--_cell));
    overflow-y: auto;
  }
  [part~="year"] { height: 32px; border-radius: 99px; font-variant-numeric: tabular-nums; }
`;
/** Windows high contrast mode, after the theme. */
export const calendarForcedColors = `
  [data-selected] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  td[data-band] { background: none; }
  [data-between] { border-block: 2px solid Highlight; }
  [data-today] { outline: 1px solid CanvasText; outline-offset: -2px; }
  button:disabled { color: GrayText; opacity: 1; }
  button:focus-visible { outline: 2px solid Highlight; }
`;

/** The icons of the calendar, which the date picker passes on. */
export const CALENDAR_ICONS = {
  arrow: "M7 10l5 5 5-5",
  "previous-icon": "M15 6l-6 6 6 6",
  "next-icon": "M9 6l6 6-6 6",
} as const;

/** What is special about a day. */
export interface DayLook {
  readonly isSelected: boolean;
  /** Whether it is in a period, and not its first or last day. */
  readonly isBetween?: boolean;
  /** Whether it is the first or the last day of a period. */
  readonly isEdge?: boolean;
  /** The part of the band of a period behind it. */
  readonly band?: "start" | "between" | "end" | undefined;
  /** More names of its part. */
  readonly parts?: readonly string[];
  /** Goes before its name, for a screen reader. */
  readonly prefix?: string;
}

const startOf = (day: string): string => `${day.slice(0, 7)}-01`;

/** Shows months, and leaves to a component what choosing a day means. */
export abstract class CalendarBase extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    min: {},
    max: {},
    locale: {},
    label: {},
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    yearLabel: { attribute: "year-label" },
    shown: { state: true },
    from: { state: true },
    choosingYear: { state: true },
  };

  /** The first day that can be chosen. */
  declare min: string;
  /** The last day that can be chosen. */
  declare max: string;
  /** The language, such as `en-GB`. Default: that of the page. */
  declare locale: string;
  /** Its name for a screen reader. */
  declare label: string;
  /** The name of the button to the month before. Default: `Previous month`. */
  declare previousLabel: string;
  /** The name of the button to the month after. Default: `Next month`. */
  declare nextLabel: string;
  /** What the button with the month does, for a screen reader. Default: `Choose a year`. */
  declare yearLabel: string;
  /** The day that the keyboard is on. Its month is shown. */
  declare protected shown: string;
  /** The first month that is shown, when there are several. */
  declare protected from: string;
  declare protected choosingYear: boolean;

  constructor() {
    super();
    this.min = "";
    this.max = "";
    this.locale = "";
    this.label = "";
    this.previousLabel = "Previous month";
    this.nextLabel = "Next month";
    this.yearLabel = "Choose a year";
    this.shown = "";
    this.from = "";
    this.choosingYear = false;
  }

  /** The day to begin with, when there is one. */
  protected abstract get firstShown(): string;
  /** What is special about a day. */
  protected abstract lookOf(day: string): DayLook;
  /** The reader has chosen a day. */
  protected abstract press(day: string): void;
  /** How many months are beside each other. */
  protected get monthCount(): number {
    return 1;
  }

  /** The day that the keyboard is on, or would be. */
  protected get current(): string {
    return clampDay(this.shown || this.firstShown || today(), this.min, this.max);
  }
  /** The first day of the first month that is shown. */
  get #from(): string {
    const month = startOf(this.current);
    const count = this.monthCount;
    if (count === 1) return month;
    if (this.from) return this.from;
    // Rather a month before it than one after the last day that can be chosen.
    const isPast = this.max !== "" && addMonths(month, count - 1) > this.max;
    const earlier = addMonths(month, 1 - count);
    return isPast && (this.min === "" || earlier >= startOf(this.min)) ? earlier : month;
  }
  /** Focuses the chosen day, or today. */
  override focus(options?: FocusOptions): void {
    void this.updateComplete.then(() =>
      this.shadowRoot?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(options),
    );
  }
  /** Shows the month of the chosen day again. */
  showValue(): void {
    this.shown = "";
    this.from = "";
    this.choosingYear = false;
  }

  protected override render(): unknown {
    const locale = languageOf(this, this.locale);
    const { current, monthCount: count } = this;
    const months = Array.from({ length: count }, (_, index) => addMonths(this.#from, index));
    const [first = current, last = first] = [months[0], months.at(-1)];
    const nameOf = (month: string, options: Intl.DateTimeFormatOptions): string =>
      formatDay(month, dayFormat(locale, options));
    const names = months.map((month) => nameOf(month, { month: "long", year: "numeric" }));
    const years = [...new Set([first, last].map((month) => nameOf(month, { year: "numeric" })))];
    const step = (part: string, label: string, by: number, path: string): unknown => {
      const to = addMonths(by < 0 ? first : last, by).slice(0, 7);
      const outside =
        (this.min !== "" && to < this.min.slice(0, 7)) ||
        (this.max !== "" && to > this.max.slice(0, 7));
      return html`<button
        part="step ${part}"
        type="button"
        aria-label=${label}
        ?disabled=${outside}
        @click=${() => this.#turn(by)}
      >
        ${icon(`${part}-icon`, path)}
      </button>`;
    };
    return html`<div part="base" role="group" aria-label=${this.label || nothing}>
      <div part="header">
        <button
          part="title"
          type="button"
          aria-expanded=${String(this.choosingYear)}
          aria-description=${this.yearLabel}
          @click=${this.#toggleYears}
        >
          <span class="month" aria-live="polite"
            >${count === 1 ? names[0] : years.join(" – ")}</span
          >
          ${icon("arrow", CALENDAR_ICONS.arrow)}
        </button>
        ${
          this.choosingYear
            ? nothing
            : [
                step("previous", this.previousLabel, -1, CALENDAR_ICONS["previous-icon"]),
                step("next", this.nextLabel, 1, CALENDAR_ICONS["next-icon"]),
              ]
        }
      </div>
      ${this.choosingYear ? this.#years(first) : this.#months(months, names, locale)}
      ${this.extra()}
    </div>`;
  }

  /** Something after the days. */
  protected extra(): unknown {
    return nothing;
  }
  /** One month has its name in the title. Each of several has its own. */
  #months(months: readonly string[], names: readonly string[], locale: string): unknown {
    const [only = ""] = months;
    if (months.length === 1) return this.#days(only, locale, names[0] ?? "");
    return html`<div class="months">
      ${months.map(
        (month, index) =>
          html`<div part="month">
            <div part="month-name" aria-live="polite">
              <span class="month">${formatDay(month, dayFormat(locale, { month: "long" }))}</span>
            </div>
            ${this.#days(month, locale, names[index] ?? "")}
          </div>`,
      )}
    </div>`;
  }
  #days(shown: string, locale: string, month: string): unknown {
    const { current } = this;
    const first = firstDayOf(locale);
    const [narrow, full] = [
      dayFormat(locale, { weekday: "short" }),
      dayFormat(locale, { weekday: "long" }),
    ];
    const spoken = dayFormat(locale, { dateStyle: "full" });
    const now = today();
    // 1 January 2024 was a Monday.
    const names = Array.from({ length: 7 }, (_, index) => addDays("2024-01-01", first - 1 + index));
    return html`<table role="grid" aria-label=${month} @keydown=${this.#dayKey}>
      <thead>
        <tr>
          ${names.map(
            (day) =>
              html`<th part="weekday" scope="col" abbr=${formatDay(day, full)}>
                ${formatDay(day, narrow)}
              </th>`,
          )}
        </tr>
      </thead>
      <tbody>
        ${weeksOf(shown, first).map(
          (week) =>
            html`<tr>
              ${week.map((day) =>
                day === undefined ? html`<td></td>` : this.#day(day, current, now, spoken),
              )}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }
  #day(day: string, current: string, now: string, spoken: Intl.DateTimeFormat): unknown {
    const { isSelected, isBetween, isEdge, band, parts = [], prefix } = this.lookOf(day);
    const isToday = day === now;
    const names = ["day", isSelected ? "day-selected" : "", ...parts, isToday ? "day-today" : ""];
    const name = formatDay(day, spoken);
    return html`<td
      role="gridcell"
      aria-selected=${String(isSelected || isBetween === true)}
      data-band=${band ?? nothing}
    >
      <button
        part=${names.filter(Boolean).join(" ")}
        type="button"
        tabindex=${day === current ? 0 : -1}
        aria-label=${prefix ? `${prefix}: ${name}` : name}
        aria-current=${isToday ? "date" : nothing}
        ?data-today=${isToday}
        ?data-selected=${isSelected}
        ?data-between=${isBetween}
        ?data-edge=${isEdge}
        ?disabled=${clampDay(day, this.min, this.max) !== day}
        @click=${() => this.#choose(day)}
        @pointerenter=${() => this.pointAt(day)}
      >
        ${partsOf(day)[2]}
      </button>
    </td>`;
  }
  /** The mouse is on a day. */
  protected pointAt(_day: string): void {}
  #years(from: string): unknown {
    const [now] = partsOf(today());
    const [shown] = partsOf(from);
    const start = this.min ? partsOf(this.min)[0] : Math.min(shown, now) - 100;
    const to = this.max ? partsOf(this.max)[0] : Math.max(shown, now) + 50;
    return html`<div
      part="years"
      role="group"
      aria-label=${this.yearLabel}
      @keydown=${this.#yearKey}
    >
      ${Array.from({ length: Math.max(1, to - start + 1) }, (_, index) => start + index).map(
        (year) =>
          html`<button
            part="year${year === shown ? " year-selected" : ""}"
            type="button"
            tabindex=${year === shown ? 0 : -1}
            aria-pressed=${String(year === shown)}
            ?data-selected=${year === shown}
            @click=${() => this.#chooseYear(year - shown)}
          >
            ${year}
          </button>`,
      )}
    </div>`;
  }

  /** Goes to a day, and shows its month if it is not shown yet. */
  #show(day: string): void {
    const from = this.#from;
    this.shown = clampDay(day, this.min, this.max);
    const count = this.monthCount;
    if (count === 1) return;
    const month = startOf(this.shown);
    const isAfter = month > addMonths(from, count - 1);
    this.from = month < from ? month : isAfter ? addMonths(month, 1 - count) : from;
  }
  /** Goes to other months. */
  #turn(by: number): void {
    const [current, from] = [this.current, this.#from];
    if (this.monthCount > 1) this.from = addMonths(from, by);
    this.#show(addMonths(current, by));
  }
  #choose(day: string): void {
    this.#show(day);
    this.press(day);
  }
  #chooseYear(years: number): void {
    this.#turn(years * 12);
    this.choosingYear = false;
    this.focus();
  }
  readonly #toggleYears = (): void => {
    this.choosingYear = !this.choosingYear;
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector('[part~="year"][data-selected]')
        ?.scrollIntoView({ block: "center" }),
    );
    if (this.choosingYear) this.focus();
  };

  readonly #dayKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const current = this.current;
    const forward = getComputedStyle(this).direction === "rtl" ? -1 : 1;
    const inWeek = (weekdayOf(current) - firstDayOf(languageOf(this, this.locale)) + 7) % 7;
    const months = event.shiftKey ? 12 : 1;
    const moves: Readonly<Record<string, () => string>> = {
      ArrowRight: () => addDays(current, forward),
      ArrowLeft: () => addDays(current, -forward),
      ArrowDown: () => addDays(current, 7),
      ArrowUp: () => addDays(current, -7),
      Home: () => addDays(current, -inWeek),
      End: () => addDays(current, 6 - inWeek),
      PageUp: () => addMonths(current, -months),
      PageDown: () => addMonths(current, months),
    };
    const next = moves[event.key]?.();
    if (!next) return;
    event.preventDefault();
    this.#show(next);
    this.focus();
  };
  readonly #yearKey = (event: KeyboardEvent): void => {
    const years = [...(this.shadowRoot?.querySelectorAll<HTMLElement>('[part~="year"]') ?? [])];
    const steps: Readonly<Record<string, number>> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: 4,
      ArrowUp: -4,
    };
    const next = years[years.indexOf(event.target as HTMLElement) + (steps[event.key] ?? 0)];
    if (!steps[event.key] || !next) return;
    event.preventDefault();
    next.focus();
  };
}
