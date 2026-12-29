/** The order of the rows of a data grid. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { nextSort, sortedRows } from "../src/internal/data-grid/sorting.js";
import type { SortColumn, SortSources, SortTypes } from "../src/internal/data-grid/sorting.js";

const column = (key: string, more: Partial<SortColumn> = {}): SortColumn => ({
  key,
  type: "string",
  derived: false,
  sort: undefined,
  ...more,
});
const order = (
  rows: readonly { readonly id: number }[],
  more: Partial<SortSources>,
  warnings: string[] = [],
): string =>
  sortedRows({
    rows,
    sort: {},
    columns: [column("a"), column("b")],
    sortTypes: {},
    collation: undefined,
    language: "en",
    textOf: () => "",
    warn: (text) => warnings.push(text),
    ...more,
  })
    .map((row) => (row as { id: number }).id)
    .join("");

const textOf = (_: string, row: object): string => `T${5 - (row as { id: number }).id}`;
const ROWS = [
  { id: 1, a: "Item 10", b: 2 },
  { id: 2, a: "item 9", b: 1 },
  { id: 3, b: 1 },
  { id: 4, a: "Zoe", b: null },
  { id: 5, a: "ada", b: 2 },
];

describe("the order of rows", () => {
  it("follows the language, with empty values as the lowest", () => {
    expect(order(ROWS, { sort: { a: 1 } })).toBe("35214");
    expect(order(ROWS, { sort: { a: -1 } })).toBe("41253");
  });
  it("can be that of a plain MongoDB", () => {
    expect(order(ROWS, { sort: { a: 1 }, collation: false })).toBe("31452");
    const collation = { locale: "en", numericOrdering: false };
    expect(order(ROWS, { sort: { a: 1 }, collation })).toBe("35124");
  });
  it("uses several keys, and keeps the order of equal rows", () => {
    expect(order(ROWS, { sort: { b: 1, a: -1 } })).toBe("42315");
    expect(order(ROWS, { sort: { b: -1 } })).toBe("15234");
  });
  it("leaves the rows alone, and returns them as they are without an order", () => {
    const rows = Object.freeze([...ROWS]);
    expect(order(rows, { sort: { a: 1 } })).toBe("35214");
    expect(order(rows, {})).toBe("12345");
  });
  it("sorts a derived column by its text", () => {
    const columns = [column("t", { derived: true })];
    expect(order(ROWS, { sort: { t: 1 }, columns, textOf })).toBe("54321");
  });
  it("lets the app sort a type or a column, together with ours", () => {
    const sortTypes: SortTypes = {
      number: (a: number | null, b: number | null) => (b ?? 0) - (a ?? 0),
      byId: (_a, _b, x: { id: number }, y: { id: number }) => y.id - x.id,
    };
    const numbers = [column("a"), column("b", { type: "number" })];
    expect(order(ROWS, { sort: { b: 1, a: 1 }, columns: numbers, sortTypes })).toBe("51324");
    expect(order(ROWS, { sort: { b: -1 }, columns: numbers, sortTypes })).toBe("42315");
    const own = [column("a", { sort: "byId" })];
    expect(order(ROWS, { sort: { a: 1 }, columns: own, sortTypes })).toBe("54321");
  });
  it("says what it cannot do, and goes on", () => {
    const warnings: string[] = [];
    expect(order(ROWS, { sort: { gone: 1 } }, warnings)).toBe("12345");
    expect(warnings).toEqual([]);
    const typo = [column("a", { sort: "typo" })];
    expect(order(ROWS, { sort: { a: 1 }, columns: typo }, warnings)).toBe("35214");
    expect(warnings.pop()).toContain('"typo"');
    expect(order(ROWS, { sort: { a: 1 }, collation: { locale: "no_such" } }, warnings)).toBe(
      "31452",
    );
    expect(warnings.pop()).toContain("no_such");
    const sortTypes = {
      string: (): number => {
        throw new Error("oops");
      },
    };
    expect(order(ROWS, { sort: { a: 1 }, sortTypes }, warnings)).toBe("35214");
    expect(warnings.pop()).toContain("oops");
  });
  it("has functions with the types of the app", () => {
    expectTypeOf({ a: (x: Date, y: Date) => +x - +y }).toExtend<SortTypes>();
    expectTypeOf({ a: () => "no" }).not.toExtend<SortTypes>();
  });
});

describe("pressing a header", () => {
  it("goes up, down and to not at all", () => {
    expect(nextSort({}, "a", false)).toEqual({ a: 1 });
    expect(nextSort({ a: 1 }, "a", false)).toEqual({ a: -1 });
    expect(nextSort({ a: -1 }, "a", false)).toEqual({});
  });
  it("starts again with another column, unless it is one more", () => {
    expect(nextSort({ a: 1, b: 1 }, "b", false)).toEqual({ b: -1 });
    expect(Object.entries(nextSort({ b: 1 }, "a", true))).toEqual([
      ["b", 1],
      ["a", 1],
    ]);
    expect(Object.entries(nextSort({ b: 1, a: 1 }, "b", true))).toEqual([
      ["b", -1],
      ["a", 1],
    ]);
    expect(nextSort({ b: -1, a: 1 }, "b", true)).toEqual({ a: 1 });
  });
});
