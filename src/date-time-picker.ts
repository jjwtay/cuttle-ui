/** Registers `<cuttle-date-time-picker>`, and the calendar, the buttons and the toggles in it. */
import "./button.js";
import "./calendar.js";
import "./toggle-group.js";
import { CuttleDateTimePicker } from "./internal/date-time-picker/date-time-picker.js";
import { register } from "./internal/register.js";

export { CuttleDateTimePicker };
export type { TimeView } from "./internal/time-picker/time-view.js";

register("cuttle-date-time-picker", CuttleDateTimePicker);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-date-time-picker": CuttleDateTimePicker;
  }
}
