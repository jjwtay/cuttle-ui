/** Registers `<cuttle-date-picker>`, and the calendar in it. */
import "./calendar.js";
import { CuttleDatePicker } from "./internal/date-picker/date-picker.js";
import { register } from "./internal/register.js";

export { CuttleDatePicker };

register("cuttle-date-picker", CuttleDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-date-picker": CuttleDatePicker;
  }
}
