/** Registers `<cuttle-date-range-picker>`, its shortcuts, and the calendar in it. */
import { CuttleDateRangePicker } from "./internal/date-range-picker/date-range-picker.js";
import { CuttleDateShortcut } from "./internal/date-range-picker/date-shortcut.js";
import { CuttleRangeCalendar } from "./internal/date-range-picker/range-calendar.js";
import { register } from "./internal/register.js";

export { CuttleDateRangePicker, CuttleDateShortcut };

register("cuttle-date-shortcut", CuttleDateShortcut);
register("cuttle-range-calendar", CuttleRangeCalendar);
register("cuttle-date-range-picker", CuttleDateRangePicker);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-date-range-picker": CuttleDateRangePicker;
    "cuttle-date-shortcut": CuttleDateShortcut;
  }
}
