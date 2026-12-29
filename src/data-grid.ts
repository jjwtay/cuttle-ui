/** Registers `<cuttle-data-grid>`. */
import { CuttleDataGrid } from "./internal/data-grid/data-grid.js";
import { register } from "./internal/register.js";

export { CuttleDataGrid };
export type { RowKey } from "./internal/data-grid/choice.js";
export type { GridChoose, SortRows } from "./internal/data-grid/data-grid.js";
export type { FormatColumn, Formatter, Formatters } from "./internal/data-grid/formatters.js";
export type {
  ColumnOption,
  DataType,
  PropertySchema,
  UiSchema,
} from "./internal/data-grid/settings.js";
export type { Comparator, Sort, SortTypes } from "./internal/data-grid/sorting.js";
export type {
  GridResizeDetail,
  GridSortDetail,
  GridState,
  GridStateDetail,
} from "./internal/data-grid/state.js";
export type { Collation } from "./internal/mingo.js";
export type { CellInfo, HeaderInfo, Widgets } from "./internal/data-grid/widgets.js";

register("cuttle-data-grid", CuttleDataGrid);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-data-grid": CuttleDataGrid;
  }
}
