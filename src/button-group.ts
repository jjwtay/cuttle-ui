/** Registers `<cuttle-button-group>`. */
import { CuttleButtonGroup } from "./internal/button-group/button-group.js";
import { register } from "./internal/register.js";

export { CuttleButtonGroup };

register("cuttle-button-group", CuttleButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-button-group": CuttleButtonGroup;
  }
}
