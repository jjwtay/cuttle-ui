/** The filters of a data grid: their queries, the way back, days, and which rows match. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { dayOf, nextDay, startOfDay } from "../src/internal/data-grid/days.js";
import { escapePattern, filterTypes } from "../src/internal/data-grid/filter-types.js";
import type { FilterContext, FilterTypes } from "../src/internal/data-grid/filter-types.js";
import { filteredRows, withFilters } from "../src/internal/data-grid/filtering.js";
import type { CreateFilter, FilterColumn } from "../src/internal/data-grid/filtering.js";
import { describedBy } from "../src/internal/data-grid/json-schema.js";

const UTC: FilterContext = { timeZone: "UTC", unit: "milliseconds" };
const at = (text: string): number => new Date(text).getTime();

describe("a day", () => {
  it.each([
    ["2026-01-08", "UTC", "2026-01-08T00:00Z"],
    ["2026-01-08", "Europe/Oslo", "2026-01-07T23:00Z"],
    ["2026-07-08", "Europe/Oslo", "2026-07-07T22:00Z"],
    ["2026-03-29", "Europe/Oslo", "2026-03-28T23:00Z"],
    ["2026-03-30", "Europe/Oslo", "2026-03-29T22:00Z"],
    ["2026-01-08", "+05:30", "2026-01-07T18:30Z"],
    ["2026-01-08", "Pacific/Kiritimati", "2026-01-07T10:00Z"],
    // The clocks went from 0:00 to 1:00 there, so the day started at 1:00.
    ["2018-11-04", "America/Sao_Paulo", "2018-11-04T03:00Z"],
    // And here from 24:00 back to 23:00.
    ["2018-02-18", "America/Sao_Paulo", "2018-02-18T03:00Z"],
    // Midnight comes twice, and the first one counts.
    ["2026-11-01", "America/Havana", "2026-11-01T04:00Z"],
  ])("%s in %s starts at %s", (day, zone, start) => {
    expect(new Date(startOfDay(day, zone)).toISOString()).toBe(new Date(start).toISOString());
    expect(dayOf(startOfDay(day, zone), zone)).toBe(day);
    expect(dayOf(startOfDay(day, zone) - 1, zone)).not.toBe(day);
  });
  it("has one after it", () => {
    expect(nextDay("2026-12-31")).toBe("2027-01-01");
    expect(nextDay("2028-02-28")).toBe("2028-02-29");
    expect(nextDay("2026-03-01", -1)).toBe("2026-02-28");
  });
});

/** Every condition, what a reader fills in, and the query. */
const QUERIES: readonly (readonly [
  keyof typeof filterTypes,
  string,
  readonly unknown[],
  object,
])[] = [
  ["string", "contains", ["C++"], { $regex: "C\\+\\+", $options: "i" }],
  ["string", "equals", ["Ada"], { $eq: "Ada" }],
  ["string", "startsWith", ["^a"], { $regex: "^\\^a", $options: "i" }],
  ["string", "endsWith", ["a$"], { $regex: "a\\$$", $options: "i" }],
  ["string", "not", ["Ada"], { $ne: "Ada" }],
  ["string", "empty", [], { $in: [null, ""] }],
  ["string", "filled", [], { $nin: [null, ""] }],
  ["number", "equals", [0], { $eq: 0 }],
  ["number", "not", [3], { $ne: 3 }],
  ["number", "more", [3], { $gt: 3 }],
  ["number", "less", [3], { $lt: 3 }],
  ["number", "between", [3, 9], { $gte: 3, $lte: 9 }],
  ["integer", "between", [3, 9], { $gte: 3, $lte: 9 }],
  ["number", "empty", [], { $eq: null }],
  ["number", "filled", [], { $ne: null }],
  ["boolean", "is", [false], { $eq: false }],
  ["enum", "in", [1, 3], { $in: [1, 3] }],
  ["enum", "notIn", ["a"], { $nin: ["a"] }],
  ["array", "some", ["a", "b"], { $in: ["a", "b"] }],
  ["array", "all", ["a", "b"], { $all: ["a", "b"] }],
  ["array", "empty", [], { $not: { $elemMatch: { $nin: [] } } }],
  ["array", "filled", [], { $elemMatch: { $nin: [] } }],
  [
    "timestamp",
    "on",
    ["2026-01-08"],
    { $gte: at("2026-01-08T00:00Z"), $lt: at("2026-01-09T00:00Z") },
  ],
  ["timestamp", "before", ["2026-01-08"], { $lt: at("2026-01-08T00:00Z") }],
  ["timestamp", "after", ["2026-01-08"], { $gte: at("2026-01-09T00:00Z") }],
  [
    "timestamp",
    "between",
    ["2026-01-08", "2026-01-10"],
    { $gte: at("2026-01-08T00:00Z"), $lt: at("2026-01-11T00:00Z") },
  ],
];
/** The first condition that can read a query, and what it reads. */
const read = (type: keyof typeof filterTypes, query: object, context = UTC): unknown => {
  for (const [name, operator] of Object.entries(filterTypes[type].operators)) {
    const values = operator.read?.({ ...query }, context);
    if (values) return [name, values];
  }
  return undefined;
};

describe("the conditions", () => {
  it.each(QUERIES)("of %s: %s %j", (type, name, values, query) => {
    expect(filterTypes[type].operators[name]?.query(values, UTC)).toEqual(query);
    expect(read(type, query)).toEqual([name, values]);
    expect(JSON.parse(JSON.stringify(query))).toEqual(query);
  });
  it("turn a range around when it is the wrong way", () => {
    const { number, timestamp } = filterTypes;
    expect(number.operators["between"]?.query([9, 3], UTC)).toEqual({ $gte: 3, $lte: 9 });
    expect(timestamp.operators["between"]?.query(["2026-01-10", "2026-01-08"], UTC)).toEqual({
      $gte: at("2026-01-08T00:00Z"),
      $lt: at("2026-01-11T00:00Z"),
    });
  });
  it("count days in the time zone and the unit of the column", () => {
    const context = { timeZone: "Europe/Oslo", unit: "seconds" } as const;
    const query = filterTypes.timestamp.operators["on"]?.query(["2026-03-29"], context) ?? {};
    // The clocks change on that day, so it has 23 hours.
    const start = at("2026-03-28T23:00Z") / 1000;
    expect(query).toEqual({ $gte: start, $lt: start + 23 * 3600 });
    expect(read("timestamp", query, context)).toEqual(["on", ["2026-03-29"]]);
    expect(read("timestamp", query)).toBeUndefined();
  });
  it("do not read a query that they did not make", () => {
    expect(read("string", { $regex: "^a.*b" })).toBeUndefined();
    expect(read("string", { $regex: "a.b", $options: "i" })).toBeUndefined();
    expect(read("number", { $gt: 3, $lt: 5 })).toBeUndefined();
    expect(read("timestamp", { $lt: 12_345 })).toBeUndefined();
    expect(read("enum", { $eq: "a" })).toEqual(["in", ["a"]]);
  });
  it("can be built on", () => {
    const types: FilterTypes = {
      string: {
        operators: {
          ...filterTypes.string.operators,
          domain: {
            label: "Has the domain",
            query: ([text]) => ({ $regex: `@${escapePattern(text)}$` }),
          },
        },
      },
    };
    expect(types["string"]?.operators["domain"]?.query(["a.no"], UTC)).toEqual({
      $regex: "@a\\.no$",
    });
  });
});

const column = (key: string, more: Partial<FilterColumn> = {}): FilterColumn => ({
  key,
  derived: false,
  filterType: "string",
  ...more,
});

const broken: CreateFilter = () => () => {
  throw new Error("No");
};

describe("the rows that match", () => {
  const rows = [
    { id: 1, name: "C++", age: 36, home: { city: "Oslo" } },
    { id: 2, name: "c", age: null, home: null },
    { id: 3, name: "Bo", age: 40 },
  ];
  const ids = (
    filters: object,
    more: { columns?: readonly FilterColumn[]; createFilter?: CreateFilter } = {},
    warnings: string[] = [],
  ): readonly number[] =>
    filteredRows({
      rows,
      filters: filters as Readonly<Record<string, never>>,
      columns: ["id", "name", "age", "home.city"].map((key) => column(key)),
      createFilter: undefined,
      textOf: (key, row) => `${key} ${(row as { id: number }).id}`,
      warn: (text) => warnings.push(text),
      ...more,
    }).map((row) => (row as { id: number }).id);

  it("match every filter, also in a part of an object", () => {
    expect(ids({})).toEqual([1, 2, 3]);
    expect(ids({ name: { $regex: "c", $options: "i" } })).toEqual([1, 2]);
    expect(ids({ name: { $regex: "c", $options: "i" }, age: { $ne: null } })).toEqual([1]);
    expect(ids({ "home.city": { $eq: "Oslo" } })).toEqual([1]);
    expect(ids({ name: "Bo" })).toEqual([3]);
  });
  it("ignore a key that is gone, and a query that is wrong", () => {
    const warnings: string[] = [];
    expect(ids({ gone: { $eq: 1 }, age: { $gte: 40 } }, {}, warnings)).toEqual([3]);
    expect(warnings).toEqual([]);
    expect(ids({ name: { $regex: "C++" }, age: { $gte: 40 } }, {}, warnings)).toEqual([3]);
    expect(ids({ name: { $nope: 1 } }, {}, warnings)).toEqual([1, 2, 3]);
    expect(warnings).toHaveLength(2);
    expect(warnings[0]).toMatch(/^The filter of "name" failed: /);
  });
  it("look in the text of a derived column, when the app asks for it", () => {
    const filters = { place: { $regex: "2$" } };
    const place = column("place", { derived: true });
    expect(ids(filters, { columns: [place] })).toEqual([2]);
    const warnings: string[] = [];
    expect(ids(filters, { columns: [{ ...place, filterType: undefined }] }, warnings)).toEqual([
      1, 2, 3,
    ]);
    expect(warnings).toHaveLength(1);
  });
  it("are decided by the app, which is asked once", () => {
    let count = 0;
    const createFilter: CreateFilter = (filters, usual) => {
      count += 1;
      const matches = usual(filters);
      return (row: { id: number }) => row.id === 1 || matches(row);
    };
    expect(ids({ age: { $gte: 40 } }, { createFilter })).toEqual([1, 3]);
    expect(count).toBe(1);
    const warnings: string[] = [];
    expect(ids({}, { createFilter: broken }, warnings)).toEqual([1, 2, 3]);
    expect(warnings).toEqual(["createFilter failed: Error: No"]);
  });
  it("gives the state without what is cleared", () => {
    const state = { sort: { a: 1 }, filters: { a: { $eq: 1 }, b: { $eq: 2 } } } as const;
    expect(withFilters(state, { a: undefined })).toEqual({
      sort: { a: 1 },
      filters: { b: { $eq: 2 } },
    });
    expect(withFilters(state, { a: undefined, b: undefined })).toEqual({ sort: { a: 1 } });
    expect(withFilters({}, { c: { $eq: 1 } })).toEqual({ filters: { c: { $eq: 1 } } });
  });
});

describe("what a JSON Schema says for a filter", () => {
  const schema = {
    properties: {
      age: { type: ["integer", "null"], minimum: 0, maximum: 130 },
      level: { enum: ["a", null] },
      tags: { type: "array", items: { oneOf: [{ const: 1, title: "One" }] } },
      codes: { type: "array", items: { $ref: "#/$defs/code" } },
    },
    $defs: { code: { type: "integer" } },
  };
  it("has the limits, what can be empty, and what is in a list", () => {
    expect(describedBy(schema, "age")).toMatchObject({
      type: "integer",
      canBeEmpty: true,
      schema: { minimum: 0, maximum: 130 },
    });
    expect(describedBy(schema, "level")).toMatchObject({ type: "enum", canBeEmpty: true });
    expect(describedBy(schema, "tags")).toMatchObject({
      type: "array",
      canBeEmpty: false,
      itemOptions: [{ value: 1, title: "One" }],
    });
    expect(describedBy(schema, "codes")).toMatchObject({ type: "array", itemType: "integer" });
  });
});

it("lets an app say what its rows are", () => {
  expectTypeOf<
    (filters: object) => (row: { archived: boolean }) => boolean
  >().toExtend<CreateFilter>();
});
