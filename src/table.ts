/** Registers `<cuttle-table>`. */
import { register } from "./internal/register.js";
import { CuttleTable } from "./internal/table/table.js";

export { CuttleTable };
export type { TableBorders } from "./internal/table/borders.js";

register("cuttle-table", CuttleTable);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-table": CuttleTable;
  }
}
