/** Registers `<cuttle-date-time-picker>`, and the calendar and the buttons in it. */
import "./button.js";
import "./calendar.js";
import { CuttleDateTimePicker } from "./internal/date-time-picker/date-time-picker.js";
import { register } from "./internal/register.js";

export { CuttleDateTimePicker };

register("cuttle-date-time-picker", CuttleDateTimePicker);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-date-time-picker": CuttleDateTimePicker;
  }
}
