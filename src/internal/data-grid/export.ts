/** Makes a file of the rows: CSV for a spreadsheet, or JSON for another program. */
import { isEmpty, isObject, valueAt } from "./values.js";

/** What the reader has chosen, and what `cuttle-export` of a data grid says. */
export interface GridExportDetail {
  readonly format: "csv" | "json";
  /** Whether the first line of a CSV has the names of the columns. */
  readonly headers: boolean;
  /** `shown`: those that match the filters, in the order of the reader. */
  readonly rows: "shown" | "all" | "chosen";
  /** `data`: every key of the data, also those that are hidden. `all`: also the derived ones. */
  readonly columns: "shown" | "data" | "all";
  /** `text`: as the grid shows them. */
  readonly values: "text" | "raw";
}

/** What the export needs to know of a column. */
export interface ExportColumn {
  readonly key: string;
  readonly title: string;
  readonly derived: boolean;
  readonly canShow: boolean;
  readonly isShown: boolean;
}

/** What the grid has. */
export interface ExportSources<Column extends ExportColumn = ExportColumn> {
  readonly rows: readonly object[];
  /** Those that match, in the order of the reader. */
  readonly view: readonly object[];
  readonly isChosen: (row: object) => boolean;
  readonly columns: readonly Column[];
  /** Those that show, in the order in which they do. */
  readonly shown: readonly Column[];
  textOf(column: Column, row: object): string;
}

/** The rows for a choice. */
export const rowsFor = (
  choice: GridExportDetail["rows"],
  { rows, view, isChosen }: Pick<ExportSources, "rows" | "view" | "isChosen">,
): readonly object[] => {
  if (choice === "chosen") return rows.filter((row) => isChosen(row));
  return choice === "all" ? rows : view;
};

/** The columns for a choice. */
export const columnsFor = <Column extends ExportColumn>(
  choice: GridExportDetail["columns"],
  { columns, shown }: Pick<ExportSources<Column>, "columns" | "shown">,
): readonly Column[] => {
  if (choice === "shown") return shown;
  return choice === "all" ? columns : columns.filter(({ derived }) => !derived);
};

/** Their names: the keys, or the titles, with the key when two have the same one. */
const namesOf = (columns: readonly ExportColumn[], isRaw: boolean): readonly string[] => {
  const used = new Set<string>();
  return columns.map(({ key, title }) => {
    const name = isRaw ? key : used.has(title) ? `${title} (${key})` : title;
    used.add(name);
    return name;
  });
};

/** A spreadsheet reads these as a formula, unless it is only a number. */
const FORMULA = /^[=+\-@\t\r]/;
const NUMBER = /^[-+][\d\s.,]+%?$/;
const csvCell = (value: unknown): string => {
  if (isEmpty(value)) return "";
  let text = isObject(value) ? JSON.stringify(value) : String(value);
  if (typeof value !== "number" && FORMULA.test(text) && !NUMBER.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
const csvLine = (values: readonly unknown[]): string => `${values.map(csvCell).join(",")}\r\n`;

/** The text of the file. */
export const exportText = <Column extends ExportColumn>(
  detail: GridExportDetail,
  sources: ExportSources<Column>,
): string => {
  const isRaw = detail.values === "raw";
  // An object that has no text of its own can only be given raw.
  const columns = columnsFor(detail.columns, sources).filter(({ canShow }) => isRaw || canShow);
  const names = namesOf(columns, isRaw);
  const valuesOf = (row: object): readonly unknown[] =>
    columns.map((column) =>
      isRaw && !column.derived ? valueAt(row, column.key) : sources.textOf(column, row),
    );
  const lines = rowsFor(detail.rows, sources).map(valuesOf);
  if (detail.format === "json") {
    const made = lines.map((values) =>
      Object.fromEntries(values.map((value, at) => [names[at] ?? "", value])),
    );
    return JSON.stringify(made, undefined, 2);
  }
  const text = [...(detail.headers ? [names] : []), ...lines].map(csvLine).join("");
  // Excel only reads other letters than those of English with this mark.
  return isRaw ? text : `\uFEFF${text}`;
};
