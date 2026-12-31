/** Registers `<cuttle-sheet>`. */
import { register } from "./internal/register.js";
import { CuttleSheet } from "./internal/sheet/sheet.js";

export { CuttleSheet };
export type { SheetCloseReason } from "./internal/sheet/sheet.js";

register("cuttle-sheet", CuttleSheet);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-sheet": CuttleSheet;
  }
}
