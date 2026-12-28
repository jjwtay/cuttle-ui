/** Registers `<cuttle-alert>`. */
import { CuttleAlert } from "./internal/alert/alert.js";
import { register } from "./internal/register.js";

export { CuttleAlert };

register("cuttle-alert", CuttleAlert);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-alert": CuttleAlert;
  }
}
