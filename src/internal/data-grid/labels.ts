/** The texts of the menus, the toolbar, the export and the pages. They load with the first of those. */

import { PLACE } from "./order.js";

/** The texts of a data grid that are not in the grid itself. */
export interface GridLabels {
  /** The filter: over the conditions. */
  readonly condition: string;
  /** Over what the reader fills in. */
  readonly value: string;
  /** Over the first of two fields. */
  readonly from: string;
  /** Over the second one. */
  readonly to: string;
  /** How to write several values. */
  readonly several: string;
  /** For a filter that the menu cannot show. */
  readonly custom: string;
  readonly clear: string;
  readonly apply: string;
  /** The toolbar: the name of all filters together. */
  readonly filters: string;
  /** The button in the chip of a filter. */
  readonly removeFilter: string;
  readonly clearAll: string;
  /** After the number of rows, with `{chosen}`. */
  readonly chosenCount: string;
  /** The button and the menu for the columns. */
  readonly columns: string;
  readonly search: string;
  readonly allColumns: string;
  /** For a column that is hidden, before its filter. */
  readonly stillFiltering: string;
  /** Before the name of a column, on the button that keeps it in view. After it comes where. */
  readonly pin: string;
  readonly pinnedStart: string;
  readonly pinnedEnd: string;
  readonly notPinned: string;
  /** Before the name of a column, on the buttons that move it. */
  readonly moveUp: string;
  readonly moveDown: string;
  /** Where a column is after that, with `{place}` and `{count}`. */
  readonly place: string;
  readonly reset: string;
  /** The button of the export, also of its form. */
  readonly export: string;
  readonly format: string;
  readonly csv: string;
  readonly csvPlain: string;
  readonly json: string;
  readonly rows: string;
  readonly shown: string;
  readonly all: string;
  readonly chosen: string;
  /** The columns that are keys of the data. */
  readonly allData: string;
  /** Those, and the ones that the app has made. */
  readonly allDerived: string;
  readonly values: string;
  readonly asShown: string;
  readonly raw: string;
  /** The pages, with `{from}`, `{to}` and `{all}`. */
  readonly range: string;
  readonly pageSize: string;
  readonly pages: string;
  readonly page: string;
  readonly previousPage: string;
  readonly nextPage: string;
}

/** In English. */
export const DEFAULT_LABELS: GridLabels = {
  condition: "Condition",
  value: "Value",
  from: "From",
  to: "To",
  several: "With commas between them",
  custom: "Custom filter",
  clear: "Clear",
  apply: "Apply",
  filters: "Filters",
  removeFilter: "Remove",
  clearAll: "Clear all",
  chosenCount: "{chosen} chosen",
  columns: "Columns",
  search: "Search",
  allColumns: "All columns",
  stillFiltering: "still filtering",
  pin: "Pin",
  pinnedStart: "at the start",
  pinnedEnd: "at the end",
  notPinned: "off",
  moveUp: "Move up",
  moveDown: "Move down",
  place: PLACE,
  reset: "Back to default",
  export: "Export",
  format: "Format",
  csv: "CSV with headers",
  csvPlain: "CSV without headers",
  json: "JSON",
  rows: "Rows",
  shown: "Shown",
  all: "All",
  chosen: "Chosen",
  allData: "All in the data",
  allDerived: "All, with those made by the page",
  values: "Values",
  asShown: "As shown",
  raw: "Raw",
  range: "{from}–{to} of {all}",
  pageSize: "Rows per page",
  pages: "Pages",
  page: "Page",
  previousPage: "Previous page",
  nextPage: "Next page",
};

/** Puts numbers in a text, such as `{from}`. */
export const fillIn = (
  text: string,
  numbers: Readonly<Record<string, number>>,
  language: string,
): string => {
  const format = new Intl.NumberFormat(language);
  return text.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.hasOwn(numbers, name) ? format.format(numbers[name] ?? 0) : whole,
  );
};
