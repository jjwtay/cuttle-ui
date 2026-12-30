/** The conditions that each type of data has, with the queries that they make. */
import { dayOf, nextDay, startOfDay } from "../time/days.js";
import type { DataType } from "./settings.js";

/** A query of MongoDB for one key, such as `{ $gte: 30 }`. */
export type FilterQuery = Readonly<Record<string, unknown>>;

/**
 * What the reader fills in: a text, several with commas between them, a number, a date such as
 * `2026-01-08`, yes or no, some of the values that a column can have, or nothing.
 */
export type FilterField = "text" | "texts" | "number" | "date" | "boolean" | "options" | "none";

/** What a condition knows about its column. */
export interface FilterContext {
  /** The time zone of the grid. */
  readonly timeZone: string;
  /** What the times in the data are counted in. */
  readonly unit: "milliseconds" | "seconds";
}

/** One condition, such as "Contains". */
export interface FilterOperator {
  /** What the reader sees. */
  readonly label: string;
  /** What the reader fills in. Default: that of its type. */
  readonly field?: FilterField;
  /** How many of those fields there are. Default: `1`. */
  readonly fields?: 1 | 2;
  /** Whether it is only there for a column where something can be missing. */
  readonly forEmpty?: boolean;
  /** Makes a query of what the reader has filled in. */
  query(values: readonly unknown[], context: FilterContext): FilterQuery;
  /** What the reader has filled in for a query, or `undefined` when it is not from here. */
  read?(query: FilterQuery, context: FilterContext): readonly unknown[] | undefined;
}

/** The conditions of a type of data. The first one shows first. */
export interface FilterType {
  /** What the reader fills in. Default: what fits the data. */
  readonly field?: FilterField;
  readonly operators: Readonly<Record<string, FilterOperator>>;
}

/** The types by their name: a type of data, or a name that `filter` has. */
export type FilterTypes = Readonly<Record<string, FilterType>>;

const SPECIAL = /[\\^$.*+?()[\]{}|]/g;
/** Makes a text safe for a `$regex`, so that it only finds itself. */
export const escapePattern = (text: unknown): string => String(text).replace(SPECIAL, "\\$&");

/** The values of these operators, when the query has no others, and none of them is empty. */
const valuesOf = (query: FilterQuery, names: readonly string[]): readonly unknown[] | undefined => {
  const values = names.map((name) => query[name]);
  const isSame = Object.keys(query).length === names.length;
  return isSame && values.every((value) => value !== undefined && value !== null)
    ? values
    : undefined;
};

/** A condition with one operator of MongoDB. */
const simple = (label: string, name: string): FilterOperator => ({
  label,
  query: ([value]) => ({ [name]: value }),
  read: (query) => valuesOf(query, [name]),
});

/** A condition that looks for a text, and ignores case. */
const matching = (label: string, start: string, end: string): FilterOperator => ({
  label,
  query: ([text]) => ({ $regex: `${start}${escapePattern(text)}${end}`, $options: "i" }),
  read: (query) => {
    const [pattern, options] = valuesOf(query, ["$regex", "$options"]) ?? [];
    if (typeof pattern !== "string" || options !== "i") return undefined;
    if (!pattern.startsWith(start) || !pattern.endsWith(end)) return undefined;
    const inside = pattern.slice(start.length, pattern.length - end.length);
    const text = inside.replace(/\\(.)/gs, "$1");
    return escapePattern(text) === inside ? [text] : undefined;
  },
});

/** A condition that needs nothing from the reader. */
const fixed = (label: string, made: FilterQuery): FilterOperator => ({
  label,
  field: "none",
  forEmpty: true,
  query: () => made,
  read: (query) => (JSON.stringify(query) === JSON.stringify(made) ? [] : undefined),
});
const EMPTY = "Is empty";
const FILLED = "Is not empty";
const forEmpty = {
  empty: fixed(EMPTY, { $eq: null }),
  filled: fixed(FILLED, { $ne: null }),
};

const readList =
  (name: string) =>
  (query: FilterQuery): readonly unknown[] | undefined => {
    const [values] = valuesOf(query, [name]) ?? [];
    return Array.isArray(values) ? (values as readonly unknown[]) : undefined;
  };
/** A condition with a list of values. */
const listed = (label: string, name: string): FilterOperator => ({
  label,
  query: (values) => ({ [name]: values }),
  read: readList(name),
});

const isMore = (a: unknown, b: unknown): boolean =>
  typeof a === "number" && typeof b === "number" ? a > b : String(a) > String(b);
/** The lowest one first. */
const inOrder = ([a, b]: readonly unknown[]): readonly [unknown, unknown] =>
  isMore(a, b) ? [b, a] : [a, b];

const start = (day: unknown, { timeZone, unit }: FilterContext): number =>
  startOfDay(String(day), timeZone) / (unit === "seconds" ? 1000 : 1);
const end = (day: unknown, context: FilterContext): number => start(nextDay(String(day)), context);
/** The days that start at these times, when they all do. */
const daysOf = (
  times: readonly unknown[] | undefined,
  context: FilterContext,
): readonly string[] | undefined => {
  const days = times?.map((time) => {
    if (typeof time !== "number" || !Number.isFinite(time)) return "";
    const day = dayOf(time * (context.unit === "seconds" ? 1000 : 1), context.timeZone);
    return start(day, context) === time ? day : "";
  });
  return days?.every(Boolean) ? days : undefined;
};

const number: FilterType = {
  field: "number",
  operators: {
    equals: simple("Equals", "$eq"),
    not: simple("Is not", "$ne"),
    more: simple("More than", "$gt"),
    less: simple("Less than", "$lt"),
    between: {
      label: "Between",
      fields: 2,
      query: (values) => {
        const [from, to] = inOrder(values);
        return { $gte: from, $lte: to };
      },
      read: (query) => valuesOf(query, ["$gte", "$lte"]),
    },
    ...forEmpty,
  },
};

/** The conditions that the grid has. An app can use them in its own. */
export const filterTypes: Readonly<Record<Exclude<DataType, "object">, FilterType>> = {
  string: {
    field: "text",
    operators: {
      contains: matching("Contains", "", ""),
      equals: simple("Equals", "$eq"),
      startsWith: matching("Starts with", "^", ""),
      endsWith: matching("Ends with", "", "$"),
      not: simple("Is not", "$ne"),
      empty: fixed(EMPTY, { $in: [null, ""] }),
      filled: fixed(FILLED, { $nin: [null, ""] }),
    },
  },
  number,
  integer: number,
  boolean: { field: "boolean", operators: { is: simple("Is", "$eq"), ...forEmpty } },
  timestamp: {
    field: "date",
    operators: {
      on: {
        label: "On",
        query: ([day], context) => ({ $gte: start(day, context), $lt: end(day, context) }),
        read: (query, context) => {
          const [from, to] = daysOf(valuesOf(query, ["$gte", "$lt"]), context) ?? [];
          return from && to === nextDay(from) ? [from] : undefined;
        },
      },
      before: {
        label: "Before",
        query: ([day], context) => ({ $lt: start(day, context) }),
        read: (query, context) => daysOf(valuesOf(query, ["$lt"]), context),
      },
      after: {
        label: "After",
        query: ([day], context) => ({ $gte: end(day, context) }),
        read: (query, context) =>
          daysOf(valuesOf(query, ["$gte"]), context)?.map((day) => nextDay(day, -1)),
      },
      between: {
        label: "Between",
        fields: 2,
        query: (values, context) => {
          const [from, to] = inOrder(values);
          return { $gte: start(from, context), $lt: end(to, context) };
        },
        read: (query, context) => {
          const [from, to] = daysOf(valuesOf(query, ["$gte", "$lt"]), context) ?? [];
          return from && to ? [from, nextDay(to, -1)] : undefined;
        },
      },
      ...forEmpty,
    },
  },
  enum: {
    field: "options",
    operators: {
      in: {
        ...listed("Is one of", "$in"),
        read: (query) => readList("$in")(query) ?? valuesOf(query, ["$eq"]),
      },
      notIn: listed("Is none of", "$nin"),
      ...forEmpty,
    },
  },
  array: {
    field: "options",
    operators: {
      some: listed("Has one of", "$in"),
      all: listed("Has all of", "$all"),
      // Mingo does not find an empty list with `$in: [null, []]`, and MongoDB does.
      empty: fixed(EMPTY, { $not: { $elemMatch: { $nin: [] } } }),
      filled: fixed(FILLED, { $elemMatch: { $nin: [] } }),
    },
  },
};

const isQuery = (value: unknown): value is FilterQuery =>
  typeof value === "object" &&
  value !== null &&
  Object.keys(value).some((name) => name.startsWith("$"));
/** A query with operators. In MongoDB, only a value means that it is equal. */
export const asQuery = (value: unknown): FilterQuery => (isQuery(value) ? value : { $eq: value });
