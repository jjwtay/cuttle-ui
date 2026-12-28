/** Registers `<cuttle-time-picker>`. */
import { register } from "./internal/register.js";
import { CuttleTimePicker } from "./internal/time-picker/time-picker.js";

export { CuttleTimePicker };

register("cuttle-time-picker", CuttleTimePicker);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-time-picker": CuttleTimePicker;
  }
}
