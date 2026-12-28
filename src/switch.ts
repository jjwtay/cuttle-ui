/** Registers `<cuttle-switch>`. */
import { CuttleSwitch } from "./internal/switch/switch.js";
import { register } from "./internal/register.js";

export { CuttleSwitch };

register("cuttle-switch", CuttleSwitch);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-switch": CuttleSwitch;
  }
}
