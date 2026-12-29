/** Registers `<cuttle-combobox>` and `<cuttle-option>`, and the chips in it. */
import "./chip.js";
import "./select.js";
import { CuttleCombobox } from "./internal/combobox/combobox.js";
import { register } from "./internal/register.js";

export type { ComboboxFilter, ComboboxSearchDetail } from "./internal/combobox/combobox.js";
export { CuttleCombobox };

register("cuttle-combobox", CuttleCombobox);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-combobox": CuttleCombobox;
  }
}
