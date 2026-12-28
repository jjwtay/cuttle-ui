/** Registers `<cuttle-checkbox>`. */
import { CuttleCheckbox } from "./internal/checkbox/checkbox.js";
import { register } from "./internal/register.js";

export { CuttleCheckbox };

register("cuttle-checkbox", CuttleCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-checkbox": CuttleCheckbox;
  }
}
