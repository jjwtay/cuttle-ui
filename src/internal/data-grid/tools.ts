/** What the toolbar gets from the grid. */
import type { RowKey } from "./choice.js";
import type { GridExportDetail } from "./export.js";
import type { FilterTypes } from "./filter-types.js";
import type { FilterChanges } from "./filtering.js";
import type { GridLabels } from "./labels.js";
import type { ShownColumn } from "./shown-columns.js";
import type { GridState } from "./state.js";

/** All that the toolbar shows and does. */
export interface GridTools {
  /** What is in it, in this order. */
  readonly items: readonly string[];
  /** Which of those are widgets of the app. */
  readonly own: readonly string[];
  readonly showsChips: boolean;
  /** The name of the grid. */
  readonly label: string;
  readonly labels: Partial<GridLabels>;
  /** How many rows there are, as text. */
  readonly count: string;
  /** With rows from a server: how many match, and how many there are without filters. */
  readonly amounts: { readonly shown?: number; readonly all?: number } | undefined;
  readonly language: string;
  /** All columns, and those that show. */
  readonly columns: readonly ShownColumn[];
  readonly shown: readonly ShownColumn[];
  /** The keys of all columns in their order, also of the checkboxes when the app has put them somewhere. */
  readonly order: readonly string[];
  readonly rows: readonly object[];
  readonly view: readonly object[];
  readonly values: readonly RowKey[];
  readonly isChosen: (row: object) => boolean;
  readonly state: GridState;
  readonly filterTypes: FilterTypes;
  textOf(column: ShownColumn, row: object): string;
  /** Changes the state as it is now, which can be newer than `state`, and tells the page. */
  readonly change: (update: (state: GridState) => GridState) => void;
  readonly filterBy: (changes: FilterChanges) => void;
  /** Tells the page about an export. Whether the grid makes the file. */
  readonly exports: (detail: GridExportDetail) => boolean;
  readonly focusGrid: () => void;
}
