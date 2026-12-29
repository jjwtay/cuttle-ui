/** Finds the rows that match the filters: with mingo, or with a function of the app. */
import { matcherWithMingo } from "../mingo.js";
import { asQuery } from "./filter-types.js";
import type { FilterQuery } from "./filter-types.js";
import type { GridState } from "./state.js";

/** The filters by key. A row matches when it matches all of them. */
export type Filters = Readonly<Record<string, FilterQuery>>;

/** Whether a row matches. Written as a method, so that an app can give the rows their type. */
export type RowTest = { test(row: object): boolean }["test"];

/** Decides which rows match. It is called once for each change of the filters or the data. */
export type CreateFilter = {
  create(
    filters: Filters,
    /** What the grid does by itself. */
    usual: (filters: Filters) => RowTest,
  ): RowTest;
}["create"];

/** What filtering needs to know of a column. */
export interface FilterColumn {
  readonly key: string;
  readonly derived: boolean;
  /** The name of its conditions, or nothing when it has none. */
  readonly filterType: string | undefined;
}

/** What decides which rows show. */
export interface FilterSources {
  readonly rows: readonly object[];
  readonly filters: Filters;
  readonly columns: readonly FilterColumn[];
  readonly createFilter: CreateFilter | undefined;
  /** The text of a derived column, which has no value. */
  readonly textOf: (key: string, row: object) => string;
  readonly warn: (text: string) => void;
}

const usualTest = (filters: Filters, { columns, textOf, warn }: FilterSources): RowTest => {
  const tests = Object.entries(filters).flatMap(([key, value]): readonly RowTest[] => {
    const column = columns.find((one) => one.key === key);
    if (!column) return [];
    if (column.derived && !column.filterType) {
      warn(`"${key}" is derived, so it has no filter unless its filter has a name.`);
      return [];
    }
    try {
      if (!column.derived) return [matcherWithMingo({ [key]: asQuery(value) })];
      const matches = matcherWithMingo({ text: asQuery(value) });
      return [(row) => matches({ text: textOf(key, row) })];
    } catch (error) {
      warn(`The filter of "${key}" failed: ${String(error)}`);
      return [];
    }
  });
  return (row) => tests.every((test) => test(row));
};

/** The rows that match all filters, in the order in which they come. */
export const filteredRows = (sources: FilterSources): readonly object[] => {
  const { rows, filters, createFilter, warn } = sources;
  if (!createFilter && Object.keys(filters).length === 0) return rows;
  const usual = (some: Filters): RowTest => usualTest(some, sources);
  if (!createFilter) return rows.filter(usual(filters));
  try {
    const test = createFilter(filters, usual);
    return rows.filter((row) => test(row));
  } catch (error) {
    warn(`createFilter failed: ${String(error)}`);
    return rows;
  }
};

/** Filters to change, by key. `undefined` takes one away. */
export type FilterChanges = Readonly<Record<string, FilterQuery | undefined>>;

/** The state with other filters. Without any, it does not have the key. */
export const withFilters = (state: GridState, changes: FilterChanges): GridState => {
  const { filters: before, ...others } = state;
  const all = Object.entries({ ...before, ...changes });
  const filters = Object.fromEntries(
    all.flatMap(([key, query]) => (query === undefined ? [] : [[key, query] as const])),
  );
  return Object.keys(filters).length > 0 ? { ...others, filters } : others;
};
