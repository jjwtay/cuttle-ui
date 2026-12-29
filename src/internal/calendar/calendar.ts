/** The calendar: the days of a month, of which one can be chosen. */
import type { PropertyOptions } from "../lit.js";
import { CalendarBase, calendarBase, calendarForcedColors } from "./calendar-base.js";
import type { DayLook } from "./calendar-base.js";
import { isDay } from "./dates.js";

/**
 * A calendar. Event: `change`, when the reader chooses a day.
 *
 * Slots: `arrow`, `previous-icon` and `next-icon`, for other icons, which are parts too.
 * Parts: `base`, `header`, `title`, `step` for the arrows, `weekday`, `day`, `years` and `year`, also
 * `day-selected`, `day-today` and `year-selected`.
 */
export class CuttleCalendar extends CalendarBase {
  static override properties: Readonly<Record<string, PropertyOptions>> = { value: {} };

  /** The chosen day, such as `2026-12-31`. */
  declare value: string;

  protected override readonly component = "calendar";
  protected override readonly componentStyles = {
    base: calendarBase,
    forcedColors: calendarForcedColors,
  };

  constructor() {
    super();
    this.value = "";
  }

  protected override get firstShown(): string {
    return isDay(this.value) ? this.value : "";
  }
  protected override lookOf(day: string): DayLook {
    return { isSelected: day === this.value };
  }
  protected override press(day: string): void {
    this.value = day;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
}
