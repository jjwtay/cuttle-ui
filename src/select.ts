/** Registers `<cuttle-select>` and `<cuttle-option>`. */
import { CuttleSelect } from "./internal/select/select.js";
import { CuttleOption } from "./internal/select/option.js";
import { register } from "./internal/register.js";

export { CuttleSelect, CuttleOption };

register("cuttle-option", CuttleOption);
register("cuttle-select", CuttleSelect);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-select": CuttleSelect;
    "cuttle-option": CuttleOption;
  }
}
