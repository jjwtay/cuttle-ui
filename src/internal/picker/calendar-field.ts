/** The base of the pickers with our calendar in their popup. */
import { CALENDAR_ICONS } from "../calendar/calendar-base.js";
import type { CuttleCalendar } from "../calendar/calendar.js";
import { svg } from "../icon.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { PickerField } from "./picker-field.js";
import { pickerBase } from "./popup-field.js";

/** The parts of the calendar, as `calendar-day` and so on. */
const CALENDAR_PARTS = [
  "header",
  "title",
  "arrow",
  "step",
  "previous",
  "next",
  "previous-icon",
  "next-icon",
  "weekday",
  "day",
  "day-selected",
  "day-today",
  "years",
  "year",
  "year-selected",
]
  .map((part) => `${part}: calendar-${part}`)
  .join(", ");

/** Before the theme. */
export const calendarFieldBase = `
  ${pickerBase}
  [part="popup"] { width: max-content; }
  /* The icons that the page gives, on their way to the calendar. */
  cuttle-calendar svg, cuttle-calendar ::slotted(*) { display: block; width: 100%; height: 100%; }
`;

/** Which days it shows, all such as `2026-12-31` or an empty text. */
export interface CalendarOptions {
  readonly value: string;
  readonly min: string;
  readonly max: string;
  readonly choose: (day: string) => void;
}

/** Passes on the texts, the icons and the parts of the calendar. */
export abstract class CalendarField extends PickerField {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    yearLabel: { attribute: "year-label" },
  };

  /** The name of the button to the month before. Default: `Previous month`. */
  declare previousLabel: string;
  /** The name of the button to the month after. Default: `Next month`. */
  declare nextLabel: string;
  /** What the button with the month does, for a screen reader. Default: `Choose a year`. */
  declare yearLabel: string;

  protected override readonly icon: string = "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4";

  constructor() {
    super();
    this.previousLabel = "Previous month";
    this.nextLabel = "Next month";
    this.yearLabel = "Choose a year";
  }

  /** The calendar in the popup, while it is open. */
  protected get calendar(): CuttleCalendar | null {
    return this.shadowRoot?.querySelector<CuttleCalendar>("cuttle-calendar") ?? null;
  }
  /** The calendar. */
  protected days({ value, min, max, choose }: CalendarOptions): unknown {
    const chosen = (event: Event): void => {
      event.stopPropagation();
      choose((event.target as CuttleCalendar).value);
    };
    return html`<cuttle-calendar
      part="calendar"
      exportparts=${CALENDAR_PARTS}
      .value=${value}
      .min=${min}
      .max=${max}
      .locale=${this.language}
      .previousLabel=${this.previousLabel}
      .nextLabel=${this.nextLabel}
      .yearLabel=${this.yearLabel}
      @change=${chosen}
      >${Object.entries(CALENDAR_ICONS).map(([name, path]) => html`<slot name=${name} slot=${name}>${svg(path)}</slot>`)}</cuttle-calendar
    >`;
  }
  protected override focusPicker(): void {
    this.calendar?.focus();
  }
}
