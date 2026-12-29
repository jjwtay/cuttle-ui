/** Which columns a data grid has, from the data, the JSON Schema and the settings. */
import { describe, expect, it } from "vitest";

import { columnsOf } from "../src/internal/data-grid/columns.js";
import type { ColumnSources } from "../src/internal/data-grid/columns.js";
import { titleOf } from "../src/internal/data-grid/titles.js";
import { valueAt } from "../src/internal/data-grid/values.js";

const make = (sources: Partial<ColumnSources>, warnings: string[] = []) =>
  columnsOf({
    rows: [],
    schema: undefined,
    uiSchema: {},
    columnOrder: [],
    visible: {},
    rowKey: "id",
    warn: (text) => warnings.push(text),
    ...sources,
  });
const keys = (sources: Partial<ColumnSources>): string[] =>
  make(sources)
    .filter(({ isShown }) => isShown)
    .map(({ key }) => key);
const typeOf = (sources: Partial<ColumnSources>): string | undefined => make(sources)[0]?.type;
const only = (property: object, more: object = {}) =>
  make({ schema: { properties: { a: property }, ...more } })[0];

describe("titles", () => {
  it.each([
    ["firstName", "First name"],
    ["first_name", "First name"],
    ["first-name", "First name"],
    ["userID", "User ID"],
    ["HTMLText", "HTML text"],
    ["address.postalCode", "Postal code"],
    ["vatnr", "Vatnr"],
    ["line2", "Line2"],
    ["__", "__"],
  ])("makes %s readable", (key, title) => {
    expect(titleOf(key, true)).toBe(title);
  });
  it("only takes the last part when it should not be readable", () => {
    expect(titleOf("address.postalCode", false)).toBe("postalCode");
  });
});

describe("values", () => {
  it("follows a path", () => {
    expect(valueAt({ a: { b: [5, 6] } }, "a.b")).toEqual([5, 6]);
    expect(valueAt({ a: { b: [5, 6] } }, "a.b.1")).toBe(6);
  });
  it("is empty when a part is missing, or only inherited", () => {
    expect(valueAt({ a: null }, "a.b")).toBeUndefined();
    expect(valueAt({ a: "text" }, "a.length.x")).toBeUndefined();
    expect(valueAt({}, "constructor")).toBeUndefined();
  });
});

describe("columns", () => {
  it("has every key of every row, in the order of the data", () => {
    expect(
      keys({
        rows: [
          { a: 1, b: 2 },
          { c: 3, a: 1 },
        ],
      }),
    ).toEqual(["a", "b", "c"]);
  });
  it("puts those of the order first, then the data, then the derived ones", () => {
    const rows = [{ a: 1, b: 2, c: 3 }];
    const uiSchema = { sum: { derived: true, format: "sum" } };
    expect(keys({ rows, uiSchema })).toEqual(["a", "b", "c", "sum"]);
    expect(keys({ rows, uiSchema, columnOrder: ["c", "sum", "gone", "c"] })).toEqual([
      "c",
      "sum",
      "a",
      "b",
    ]);
  });
  it("hides a column only when it says so", () => {
    expect(keys({ rows: [{ a: 1, b: 2 }], uiSchema: { a: { hide: true }, b: {} } })).toEqual(["b"]);
  });
  it("lets the reader show and hide columns, and wins from the settings", () => {
    const rows = [{ a: 1, b: 2, c: { x: 1 } }];
    const uiSchema = { a: { hide: true } };
    expect(keys({ rows, uiSchema, visible: { a: true, b: false, c: true, gone: true } })).toEqual([
      "a",
    ]);
  });
  it("still knows a column that is hidden, because it can be sorted", () => {
    expect(make({ rows: [{ a: 1 }], uiSchema: { a: { hide: true } } })).toMatchObject([
      { key: "a", type: "number", isShown: false },
    ]);
  });
  it("shows an object only with a format or a cell", () => {
    const rows = [{ a: { x: 1 }, b: { x: 1 }, c: { x: 1 }, d: [1] }];
    const uiSchema = { b: { format: "f" }, c: { cell: "c" }, "a.x": {} };
    expect(keys({ rows, uiSchema })).toEqual(["b", "c", "d", "a.x"]);
  });
  it("knows the columns of the settings and the schema before there is data", () => {
    const schema = { properties: { a: { type: "string" }, o: { type: "object" } } };
    expect(keys({ schema, uiSchema: { b: {} } })).toEqual(["a", "b"]);
  });
  it("says when a key is not in the data, unless it is derived or described", () => {
    const warnings: string[] = [];
    const rows = [{ a: 1 }];
    const schema = { properties: { c: {} } };
    make({ rows, schema, uiSchema: { typo: {}, c: {}, d: { derived: true } } }, warnings);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('"typo"');
  });
  it("leaves out a key with a dot in it, because that is a path", () => {
    const warnings: string[] = [];
    expect(make({ rows: [{ "a.b": 1, c: 1 }] }, warnings).map(({ key }) => key)).toEqual(["c"]);
    expect(warnings[0]).toContain('"a.b"');
  });
});

describe("types", () => {
  it.each([
    [1.5, "number"],
    ["a", "string"],
    [true, "boolean"],
    [["a"], "array"],
  ])("sees that %j is a %s", (value, type) => {
    expect(typeOf({ rows: [{ a: null }, { a: value }] })).toBe(type);
  });
  it("is a text when the data says nothing", () => {
    expect(typeOf({ rows: [{ a: null }] })).toBe("string");
  });
  it("lets the settings win from the schema, and the schema from the data", () => {
    const rows = [{ a: 1 }];
    const schema = { properties: { a: { type: "integer", title: "From schema" } } };
    expect(typeOf({ rows, schema })).toBe("integer");
    expect(typeOf({ rows, schema, uiSchema: { a: { type: "timestamp" } } })).toBe("timestamp");
    expect(make({ rows, schema })[0]?.title).toBe("From schema");
    expect(make({ rows, schema, uiSchema: { a: { title: "Mine" } } })[0]?.title).toBe("Mine");
  });
  it("looks in the data when the schema allows different types", () => {
    const schema = { properties: { a: { type: ["string", "number", "null"] } } };
    expect(typeOf({ rows: [{ a: 1 }], schema })).toBe("number");
    expect(typeOf({ schema: { properties: { a: { type: ["integer", "null"] } } } })).toBe(
      "integer",
    );
  });
});

describe("a JSON Schema", () => {
  it("has the choices, with their titles", () => {
    expect(only({ enum: ["x", 3, null] })).toMatchObject({
      type: "enum",
      options: [
        { value: "x", title: "x" },
        { value: 3, title: "3" },
      ],
    });
    expect(only({ oneOf: [{ const: 3, title: "High" }, { const: 1 }] })).toMatchObject({
      type: "enum",
      options: [
        { value: 3, title: "High" },
        { value: 1, title: "1" },
      ],
    });
  });
  it("follows references, and puts parts together", () => {
    const $defs = { "a/b": { type: "number", title: "Money", description: "In euros" } };
    expect(only({ $ref: "#/$defs/a~1b", title: "Pay" }, { $defs })).toMatchObject({
      type: "number",
      title: "Pay",
      description: "In euros",
    });
    expect(only({ allOf: [{ type: "integer" }, { title: "Age" }] })).toMatchObject({
      type: "integer",
      title: "Age",
    });
  });
  it("describes the parts of an object", () => {
    const schema = {
      properties: { home: { $ref: "#/$defs/home" } },
      $defs: { home: { type: "object", properties: { city: { title: "Town" } } } },
    };
    expect(make({ schema, uiSchema: { "home.city": {} } })).toMatchObject([
      { key: "home", isShown: false },
      { key: "home.city", title: "Town" },
    ]);
  });
  it("does not hang on a reference to itself, or fail on nonsense", () => {
    expect(only({ $ref: "#/properties/a" })).toMatchObject({ key: "a", type: "string" });
    expect(only({ $ref: "https://example.com/a" })).toMatchObject({ type: "string" });
    expect(make({ schema: { properties: "no" } })).toEqual([]);
  });
});
