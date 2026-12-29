/** What the menu of a filter gets, ours or one of the app. */
import { filterTypes as ours } from "./filter-types.js";
import type {
  FilterContext,
  FilterField,
  FilterQuery,
  FilterType,
  FilterTypes,
} from "./filter-types.js";
import type { FilterChanges, Filters } from "./filtering.js";
import type { ColumnOption, PropertySchema } from "./settings.js";
import type { ShownColumn } from "./shown-columns.js";
import { isEmpty, valueAt } from "./values.js";

/** What a menu for a filter gets in its property `filter`. */
export interface FilterInfo extends FilterContext {
  /** The key of the column. */
  readonly key: string;
  readonly title: string;
  /** What the data is, such as `string`. */
  readonly type: string;
  /** The filter of this column now, if any. */
  readonly query: FilterQuery | undefined;
  /** Those of all columns. */
  readonly filters: Filters;
  /** The conditions that the column can have. */
  readonly conditions: FilterType;
  /** What the reader fills in, when a condition does not say it. */
  readonly field: FilterField;
  /** The values that it can have, when they are known. */
  readonly options: readonly ColumnOption[];
  /** What is in a list, such as `number`. */
  readonly itemType: string | undefined;
  /** Whether a value can be missing. */
  readonly canBeEmpty: boolean;
  /** What the app has set for the column. */
  readonly settings: PropertySchema;
  /** What the JSON Schema says about it. */
  readonly schema: Readonly<Record<string, unknown>> | undefined;
  /** The language of the grid, such as `en`. */
  readonly language: string;
  /** Sets the filter of this column. `undefined` takes it away. */
  readonly setFilter: (query: FilterQuery | undefined) => void;
  /** Changes the filters of these columns, and leaves the others alone. */
  readonly setFilters: (changes: FilterChanges) => void;
  /** Takes the filter of this column away. */
  readonly clear: () => void;
  /** Closes the menu. The focus goes back to the header. */
  readonly close: () => void;
}

const FIELDS: Readonly<Record<string, FilterField>> = {
  number: "number",
  integer: "number",
  boolean: "boolean",
  timestamp: "date",
  enum: "options",
  array: "options",
};

/** What the reader fills in for a type of data. */
export const fieldOfType = (type: string): FilterField => FIELDS[type] ?? "text";

/** The conditions with a name: those of the app, or ours. */
export const conditionsOf = (name: string, types: FilterTypes): FilterType | undefined =>
  [types, ours as FilterTypes].find((map) => Object.hasOwn(map, name))?.[name];

/** Each value that is in the data, in the order of its text. */
const valuesIn = (rows: readonly object[], key: string): readonly ColumnOption[] =>
  [...new Set(rows.map((row) => valueAt(row, key)))]
    .filter((value) => !isEmpty(value))
    .map((value) => ({ value, title: String(value) }))
    .toSorted((a, b) => a.title.localeCompare(b.title));

const itemTypeOf = (rows: readonly object[], key: string): string | undefined => {
  for (const row of rows) {
    const value = valueAt(row, key);
    if (Array.isArray(value) && value.length > 0) return typeof value[0];
  }
  return undefined;
};

/** What the grid knows when a menu opens. */
export interface FilterInfoSources extends Pick<FilterInfo, "filters" | "setFilters" | "close"> {
  readonly column: ShownColumn;
  readonly rows: readonly object[];
  readonly filterTypes: FilterTypes;
}

/** Looks in the data for what the settings do not say. This is only done when a menu opens. */
export const filterInfoOf = (sources: FilterInfoSources): FilterInfo => {
  const { column, rows, filters, filterTypes, setFilters, close } = sources;
  const { key, title, type, options, itemOptions, unit, derived } = column;
  const conditions = conditionsOf(column.filterType ?? type, filterTypes) ?? { operators: {} };
  const isMissing = (row: object): boolean => {
    const value = valueAt(row, key);
    return isEmpty(value) || value === "" || (Array.isArray(value) && value.length === 0);
  };
  const setFilter = (query: FilterQuery | undefined): void => setFilters({ [key]: query });
  return {
    key,
    title,
    type,
    query: Object.hasOwn(filters, key) ? filters[key] : undefined,
    filters,
    conditions,
    field: conditions.field ?? fieldOfType(type),
    options: options ?? itemOptions ?? (type === "enum" ? valuesIn(rows, key) : []),
    itemType: column.itemType ?? itemTypeOf(rows, key),
    canBeEmpty: !derived && (column.canBeEmpty || rows.some(isMissing)),
    settings: column.settings,
    schema: column.schema,
    unit,
    timeZone: column.timeZone,
    language: column.language,
    setFilter,
    setFilters,
    clear: () => setFilter(undefined),
    close,
  };
};
