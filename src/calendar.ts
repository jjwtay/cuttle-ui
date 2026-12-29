/** Registers `<cuttle-calendar>`. */
import { CuttleCalendar } from "./internal/calendar/calendar.js";
import { register } from "./internal/register.js";

export { CuttleCalendar };

register("cuttle-calendar", CuttleCalendar);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-calendar": CuttleCalendar;
  }
}
