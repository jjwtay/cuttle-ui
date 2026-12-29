/** Puts the rows in order: with mingo, or with a function of the app. */
import { sortWithMingo } from "../mingo.js";
import type { Collation } from "../mingo.js";
import { valueAt } from "./values.js";

/** The order by key, as in MongoDB: `1` is up, and `-1` is down. The first key matters most. */
export type Sort = Readonly<Record<string, 1 | -1>>;

/**
 * Compares two values, from low to high. Written as a method, so that an app can give the values
 * and the rows the types that it knows.
 */
export type Comparator = {
  compare(a: unknown, b: unknown, rowA: object, rowB: object): number;
}["compare"];

/** Comparators by the name of a type, or by the name that `sort` has. */
export type SortTypes = Readonly<Record<string, Comparator>>;

/** What sorting needs to know of a column. */
export interface SortColumn {
  readonly key: string;
  readonly type: string;
  readonly derived: boolean;
  /** The name of a comparator, or `false` when a reader cannot sort it. */
  readonly sort: string | false | undefined;
}

/** What the order is made of. */
export interface SortSources {
  readonly rows: readonly object[];
  readonly sort: Sort;
  readonly columns: readonly SortColumn[];
  readonly sortTypes: SortTypes;
  /** `false` for the plain order of MongoDB. Default: the language, with numbers read as numbers. */
  readonly collation: Collation | false | undefined;
  readonly language: string;
  /** The text of a derived column, which has no value. */
  readonly textOf: (key: string, row: object) => string;
  readonly warn: (text: string) => void;
}

const collationOf = ({ collation, language, warn }: SortSources): Collation | undefined => {
  if (collation === false) return undefined;
  const wanted = collation ?? { locale: language, numericOrdering: true };
  try {
    Intl.getCanonicalLocales(wanted.locale);
    return wanted;
  } catch {
    warn(`"${wanted.locale}" in collation is not a language.`);
    return undefined;
  }
};

const comparatorOf = (
  { key, type, sort }: SortColumn,
  { sortTypes, warn }: SortSources,
): Comparator | undefined => {
  if (sort && !Object.hasOwn(sortTypes, sort))
    warn(`There is no "${sort}" in sortTypes for "${key}".`);
  const name = [sort || type, type].find((one) => Object.hasOwn(sortTypes, one));
  return name === undefined ? undefined : sortTypes[name];
};

/** The rows in order. It sorts by the last key first, because equal rows keep their order. */
export const sortedRows = (sources: SortSources): readonly object[] => {
  const { sort, columns, textOf, warn } = sources;
  const collation = collationOf(sources);
  let { rows } = sources;
  for (const [key, direction] of Object.entries(sort).toReversed()) {
    const column = columns.find((one) => one.key === key);
    if (!column || (direction !== 1 && direction !== -1)) continue;
    const compare = comparatorOf(column, sources);
    if (compare) {
      try {
        const values = rows.map((row) => ({ row, value: valueAt(row, key) }));
        rows = values
          .toSorted((a, b) => direction * compare(a.value, b.value, a.row, b.row))
          .map(({ row }) => row);
        continue;
      } catch (error) {
        warn(`The order of "${key}" failed: ${String(error)}`);
      }
    }
    if (column.derived) {
      const texts = rows.map((row) => ({ row, text: textOf(key, row) }));
      rows = sortWithMingo(texts, { text: direction }, collation).map(({ row }) => row);
    } else rows = sortWithMingo(rows, { [key]: direction }, collation);
  }
  return rows;
};

/** The order after a press on a header: up, down, and not at all. */
export const nextSort = (sort: Sort, key: string, isMore: boolean): Sort => {
  const next = sort[key] === 1 ? -1 : sort[key] === -1 ? undefined : 1;
  return withDirection(sort, key, next, isMore);
};

/** The order with another direction for one key. The other keys only stay when it is one more. */
export const withDirection = (
  sort: Sort,
  key: string,
  direction: 1 | -1 | undefined,
  isMore: boolean,
): Sort => {
  const kept = isMore ? Object.entries(sort) : [];
  const others = kept.filter(([one]) => direction !== undefined || one !== key);
  return Object.fromEntries(
    direction === undefined ? others : [...new Map([...others, [key, direction] as const])],
  );
};
