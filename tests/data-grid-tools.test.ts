/** What the toolbar of a data grid calculates: pages, hidden columns, texts of filters, and the export. */
import { describe, expect, it } from "vitest";

import { exportText } from "../src/internal/data-grid/export.js";
import type { ExportColumn, ExportSources } from "../src/internal/data-grid/export.js";
import { filterText } from "../src/internal/data-grid/filter-text.js";
import type { FilterTextColumn } from "../src/internal/data-grid/filter-text.js";
import { DEFAULT_LABELS } from "../src/internal/data-grid/labels.js";
import { pageAt } from "../src/internal/data-grid/pages.js";
import { isArranged, withoutArrangement, withVisible } from "../src/internal/data-grid/visible.js";

describe("a page", () => {
  it.each([
    [
      { count: 240, size: 25, page: 1 },
      { page: 1, pages: 10, start: 0, end: 25 },
    ],
    [
      { count: 240, size: 25, page: 10 },
      { page: 10, pages: 10, start: 225, end: 240 },
    ],
    [
      { count: 240, size: 25, page: 99 },
      { page: 10, pages: 10, start: 225, end: 240 },
    ],
    [
      { count: 240, size: 25, page: -1 },
      { page: 1, pages: 10, start: 0, end: 25 },
    ],
    [
      { count: 240, size: 25, page: Number.NaN },
      { page: 1, pages: 10, start: 0, end: 25 },
    ],
    [
      { count: 0, size: 25, page: 3 },
      { page: 1, pages: 1, start: 0, end: 0 },
    ],
    [
      { count: 240, size: undefined, page: 3 },
      { page: 1, pages: 1, start: 0, end: 240 },
    ],
  ])("of %j is %j", (asked, page) => {
    expect(pageAt(asked)).toEqual(page);
  });
});

describe("showing and hiding columns", () => {
  const columns = [
    { key: "a", canShow: true, settings: {} },
    { key: "b", canShow: true, settings: { hide: true } },
    { key: "c", canShow: true, settings: {} },
    { key: "d", canShow: false, settings: {} },
  ];
  it("only keeps what is different from the settings", () => {
    expect(withVisible({}, columns, ["a", "b"], true)).toEqual({ visible: { b: true } });
    expect(withVisible({ visible: { b: true } }, columns, ["b"], false)).toEqual({});
    expect(withVisible({ sort: { a: 1 } }, columns, ["a"], false)).toEqual({
      sort: { a: 1 },
      visible: { a: false },
    });
  });
  it("leaves at least one column", () => {
    expect(withVisible({}, columns, ["a", "b", "c"], false)).toEqual({ visible: { c: false } });
    expect(withVisible({ visible: { a: false } }, columns, ["c"], false)).toEqual({
      visible: { a: false },
    });
  });
  it("goes back to what the app has set, without the filters and the order of the rows", () => {
    const state = {
      sort: { a: 1 },
      filters: { a: { $eq: 1 } },
      visible: { a: false },
      columnOrder: ["c"],
      widths: { a: 90 },
      pageSize: 50,
    } as const;
    expect(isArranged(state)).toBe(true);
    const after = withoutArrangement(state);
    expect(after).toEqual({ sort: { a: 1 }, filters: { a: { $eq: 1 } }, pageSize: 50 });
    expect(isArranged(after)).toBe(false);
  });
});

const column = (more: Partial<FilterTextColumn> = {}): FilterTextColumn => ({
  type: "string",
  filterType: undefined,
  options: undefined,
  itemOptions: undefined,
  unit: "milliseconds",
  timeZone: "UTC",
  language: "en",
  yes: "Yes",
  no: "No",
  ...more,
});
describe("the text of a filter", () => {
  const options = [
    { value: 1, title: "Low" },
    { value: 3, title: "High" },
  ];
  it.each([
    ["Contains C++", { $regex: "C\\+\\+", $options: "i" }, {}],
    ["Is empty", { $in: [null, ""] }, {}],
    ["Between 1,000 – 2,000", { $gte: 1000, $lte: 2000 }, { type: "number" }],
    ["Is one of Low, High", { $in: [1, 3] }, { type: "enum", options }],
    ["Has one of High", { $in: [3] }, { type: "array", itemOptions: options }],
    ["Is Yes", { $eq: true }, { type: "boolean" }],
    [
      "On Jan 8, 2026",
      { $gte: Date.parse("2026-01-08T00:00Z"), $lt: Date.parse("2026-01-09T00:00Z") },
      { type: "timestamp" },
    ],
    ["Custom filter", { $regex: "^a|b" }, {}],
  ])("is %s", (text, query, more) => {
    expect(filterText(query, column(more), {}, DEFAULT_LABELS)).toBe(text);
  });
});

const make = (key: string, more: Partial<ExportColumn> = {}): ExportColumn => ({
  key,
  title: key.toUpperCase(),
  derived: false,
  canShow: true,
  isShown: true,
  ...more,
});

describe("the export", () => {
  const rows = [
    { id: 1, name: 'Ada "A"', age: 1200, tags: ["x", "y"], secret: 1 },
    { id: 2, name: "=SUM(A1)", age: -5, tags: null, secret: 2 },
    { id: 3, name: "Bo,\nLind", age: 0, tags: [], secret: 3 },
  ];
  const sources: ExportSources = {
    rows,
    view: [rows[1], rows[0]].filter((row) => row !== undefined),
    isChosen: (row) => (row as { id: number }).id === 3,
    columns: [
      make("id"),
      make("name"),
      make("age"),
      make("tags", { canShow: false, isShown: false }),
      make("secret", { isShown: false }),
      make("sum", { derived: true, title: "Sum" }),
    ],
    shown: ["name", "id", "sum"].map((key) => make(key, { derived: key === "sum" })),
    textOf: ({ key }, row) =>
      key === "sum" ? "total" : `${String((row as Record<string, unknown>)[key])}!`,
  };
  const base = {
    format: "csv",
    headers: true,
    rows: "shown",
    columns: "shown",
    values: "text",
  } as const;

  it("writes CSV as shown, for a spreadsheet", () => {
    expect(exportText(base, sources)).toBe(
      '\uFEFFNAME,ID,SUM\r\n\'=SUM(A1)!,2!,total\r\n"Ada ""A""!",1!,total\r\n',
    );
  });
  it("writes CSV with the raw values, also with commas and lines in them", () => {
    const text = exportText({ ...base, rows: "all", columns: "data", values: "raw" }, sources);
    expect(text).toBe(
      'id,name,age,tags,secret\r\n1,"Ada ""A""",1200,"[""x"",""y""]",1\r\n2,\'=SUM(A1),-5,,2\r\n3,"Bo,\nLind",0,[],3\r\n',
    );
  });
  it("can leave out the headers", () => {
    const detail = { ...base, headers: false, rows: "chosen", values: "raw" } as const;
    expect(exportText(detail, sources)).toBe('"Bo,\nLind",3,total\r\n');
  });
  it("writes JSON with the keys and values of the data, or with the texts", () => {
    const json = { ...base, format: "json", values: "raw", rows: "chosen" } as const;
    expect(JSON.parse(exportText({ ...json, columns: "all" }, sources))).toEqual([
      { ...rows[2], sum: "total" },
    ]);
    expect(JSON.parse(exportText({ ...json, values: "text" }, sources))).toEqual([
      { NAME: "Bo,\nLind!", ID: "3!", SUM: "total" },
    ]);
  });
  it("does not lose a column when two have the same title", () => {
    const twins = [make("a", { title: "Same" }), make("b", { title: "Same" })];
    const text = exportText(
      { ...base, format: "json", rows: "chosen" },
      { ...sources, shown: twins },
    );
    expect(Object.keys((JSON.parse(text) as [object])[0])).toEqual(["Same", "Same (b)"]);
  });
  it.each(["=1+1", "+1+1", "-1+1", "@a", "\t=1"])("makes %j harmless", (name) => {
    const text = exportText(
      { ...base, headers: false },
      {
        ...sources,
        view: [{ name }],
        shown: [make("name")],
        textOf: () => name,
      },
    );
    expect(text).toBe(`\uFEFF'${name}\r\n`);
  });
  it.each(["-5", "+4,5", "-1,200.50", "-20%", "−5"])("leaves the number %j alone", (name) => {
    const text = exportText(
      { ...base, format: "csv", headers: false },
      {
        ...sources,
        view: [{ name }],
        shown: [make("name")],
        textOf: () => name,
      },
    );
    expect(text.replaceAll('"', "")).toBe(`\uFEFF${name}\r\n`);
  });
});
