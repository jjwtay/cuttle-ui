/** The calendar: the days of a month, of which one can be chosen. */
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
  isDay,
  partsOf,
  today,
  weekdayOf,
  weeksOf,
} from "./dates.js";

const base = `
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
const forcedColors = `
  [data-selected] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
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

/**
 * A calendar. Event: `change`, when the reader chooses a day.
 *
 * Slots: `arrow`, `previous-icon` and `next-icon`, for other icons, which are parts too.
 * Parts: `base`, `header`, `title`, `step` for the arrows, `weekday`, `day`, `years` and `year`, also
 * `day-selected`, `day-today` and `year-selected`.
 */
export class CuttleCalendar extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    min: {},
    max: {},
    locale: {},
    label: {},
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    yearLabel: { attribute: "year-label" },
    shown: { state: true },
    choosingYear: { state: true },
  };

  /** The chosen day, such as `2026-12-31`. */
  declare value: string;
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
  declare protected choosingYear: boolean;

  protected override readonly component = "calendar";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.value = "";
    this.min = "";
    this.max = "";
    this.locale = "";
    this.label = "";
    this.previousLabel = "Previous month";
    this.nextLabel = "Next month";
    this.yearLabel = "Choose a year";
    this.shown = "";
    this.choosingYear = false;
  }

  /** The day that the keyboard is on, or would be. */
  get #current(): string {
    const start = this.shown || (isDay(this.value) ? this.value : today());
    return clampDay(start, this.min, this.max);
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
    this.choosingYear = false;
  }

  protected override render(): unknown {
    const locale = languageOf(this, this.locale);
    const current = this.#current;
    const month = formatDay(current, dayFormat(locale, { month: "long", year: "numeric" }));
    const step = (part: string, label: string, by: number, path: string): unknown => {
      const to = addMonths(current, by).slice(0, 7);
      const outside =
        (this.min !== "" && to < this.min.slice(0, 7)) ||
        (this.max !== "" && to > this.max.slice(0, 7));
      return html`<button
        part="step ${part}"
        type="button"
        aria-label=${label}
        ?disabled=${outside}
        @click=${() => this.#show(addMonths(current, by))}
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
          <span class="month" aria-live="polite">${month}</span>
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
      ${this.choosingYear ? this.#years(current) : this.#days(current, locale, month)}
    </div>`;
  }

  #days(current: string, locale: string, month: string): unknown {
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
        ${weeksOf(current, first).map(
          (week) =>
            html`<tr>
              ${week.map((day) =>
                day === undefined
                  ? html`<td></td>`
                  : html`<td role="gridcell" aria-selected=${String(day === this.value)}>
                      <button
                        part="day${day === this.value ? " day-selected" : ""}${day === now ? " day-today" : ""}"
                        type="button"
                        tabindex=${day === current ? 0 : -1}
                        aria-label=${formatDay(day, spoken)}
                        aria-current=${day === now ? "date" : nothing}
                        ?data-today=${day === now}
                        ?data-selected=${day === this.value}
                        ?disabled=${clampDay(day, this.min, this.max) !== day}
                        @click=${() => this.#choose(day)}
                      >
                        ${partsOf(day)[2]}
                      </button>
                    </td>`,
              )}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }
  #years(current: string): unknown {
    const [now] = partsOf(today());
    const [shown] = partsOf(current);
    const from = this.min ? partsOf(this.min)[0] : Math.min(shown, now) - 100;
    const to = this.max ? partsOf(this.max)[0] : Math.max(shown, now) + 50;
    return html`<div
      part="years"
      role="group"
      aria-label=${this.yearLabel}
      @keydown=${this.#yearKey}
    >
      ${Array.from({ length: Math.max(1, to - from + 1) }, (_, index) => from + index).map(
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

  #show(day: string): void {
    this.shown = clampDay(day, this.min, this.max);
  }
  #choose(day: string): void {
    this.shown = day;
    this.value = day;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
  #chooseYear(years: number): void {
    this.#show(addMonths(this.#current, years * 12));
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
    const current = this.#current;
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
