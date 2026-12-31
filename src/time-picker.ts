/** Registers `<cuttle-time-picker>`, and the toggles in it. */
import { register } from "./internal/register.js";
import { CuttleTimePicker } from "./internal/time-picker/time-picker.js";
import "./toggle-group.js";

export { CuttleTimePicker };
export type { TimeView } from "./internal/time-picker/time-view.js";

register("cuttle-time-picker", CuttleTimePicker);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-time-picker": CuttleTimePicker;
  }
}
