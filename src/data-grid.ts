/** Registers `<cuttle-data-grid>`. */
import { CuttleDataGrid } from "./internal/data-grid/data-grid.js";
import { register } from "./internal/register.js";

export { CuttleDataGrid };
export type { FormatColumn, Formatter, Formatters } from "./internal/data-grid/formatters.js";
export type {
  ColumnOption,
  DataType,
  PropertySchema,
  UiSchema,
} from "./internal/data-grid/settings.js";
export type { CellInfo, HeaderInfo, Widgets } from "./internal/data-grid/widgets.js";

register("cuttle-data-grid", CuttleDataGrid);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-data-grid": CuttleDataGrid;
  }
}
