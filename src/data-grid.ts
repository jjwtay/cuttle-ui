/** Registers `<cuttle-data-grid>` and `<cuttle-grid-header>`. */
import { CuttleDataGrid } from "./internal/data-grid/data-grid.js";
import { CuttleGridHeader } from "./internal/data-grid/grid-header.js";
import { register } from "./internal/register.js";

export { CuttleDataGrid, CuttleGridHeader };
export type { RowKey } from "./internal/data-grid/choice.js";
export type { GridChoose, SortRows } from "./internal/data-grid/data-grid.js";
export { escapePattern, filterTypes } from "./internal/data-grid/filter-types.js";
export type {
  FilterContext,
  FilterField,
  FilterOperator,
  FilterQuery,
  FilterType,
  FilterTypes,
} from "./internal/data-grid/filter-types.js";
export type { FilterInfo } from "./internal/data-grid/filter-info.js";
export type {
  CreateFilter,
  FilterChanges,
  Filters,
  RowTest,
} from "./internal/data-grid/filtering.js";
export type { GridExportDetail } from "./internal/data-grid/export.js";
export type { GridLabels } from "./internal/data-grid/labels.js";
export type { FormatColumn, Formatter, Formatters } from "./internal/data-grid/formatters.js";
export type {
  ColumnOption,
  DataType,
  PropertySchema,
  UiSchema,
} from "./internal/data-grid/settings.js";
export type { Comparator, Sort, SortTypes } from "./internal/data-grid/sorting.js";
export type {
  GridClickDetail,
  GridFilterDetail,
  GridLoadDetail,
  GridPageDetail,
  GridReorderDetail,
  GridResizeDetail,
  GridSortDetail,
  GridState,
  GridStateDetail,
} from "./internal/data-grid/state.js";
export type { TableBorders } from "./internal/table/borders.js";
export type { Collation } from "./internal/mingo.js";
export type { CellInfo, ChoiceInfo, HeaderInfo, Widgets } from "./internal/data-grid/widgets.js";

register("cuttle-grid-header", CuttleGridHeader);
register("cuttle-data-grid", CuttleDataGrid);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-data-grid": CuttleDataGrid;
    "cuttle-grid-header": CuttleGridHeader;
  }
}
