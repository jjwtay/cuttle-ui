/** How a data grid writes values, and which time zone it uses. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { textOf } from "../src/internal/data-grid/formatters.js";
import type { FormatColumn, Formatters } from "../src/internal/data-grid/formatters.js";
import { timeZoneOf } from "../src/internal/data-grid/time-zone.js";

const NOW = Date.UTC(2026, 0, 8, 13, 5, 9);
const column = (more: Partial<FormatColumn> = {}): FormatColumn => ({
  key: "a",
  title: "A",
  type: "string",
  format: undefined,
  unit: "milliseconds",
  derived: false,
  options: undefined,
  language: "en-US",
  timeZone: "UTC",
  yes: "Yes",
  no: "No",
  ...more,
});
const errors: string[] = [];
const write = (value: unknown, more: Partial<FormatColumn> = {}, own: Formatters = {}, row = {}) =>
  textOf({
    value,
    row,
    column: column(more),
    formatters: own,
    now: NOW,
    warn: (t) => errors.push(t),
  });

describe("our formats", () => {
  it.each([
    [1234.5, { type: "number" }, "1,234.5"],
    [1234.5, { type: "number", language: "de" }, "1.234,5"],
    [1234, { type: "number", format: "text" }, "1234"],
    [0.256, { format: "percent" }, "25.6%"],
    [true, { type: "boolean" }, "Yes"],
    [false, { type: "boolean" }, "No"],
    [["a", 2], { type: "array" }, "a, 2"],
    [3, { type: "enum", options: [{ value: 3, title: "High" }] }, "High"],
    [4, { type: "enum", options: [{ value: 3, title: "High" }] }, "4"],
    [null, { type: "number" }, ""],
    ["no number", { type: "number" }, "no number"],
  ])("writes %j with %j as %s", (value, more, text) => {
    expect(write(value, more as Partial<FormatColumn>)).toBe(text);
  });
  it.each([
    [undefined, "Jan 8, 2026, 1:05 PM"],
    ["datetime-seconds", "Jan 8, 2026, 1:05:09 PM"],
    ["date", "Jan 8, 2026"],
    ["date-short", "1/8/26"],
    ["time", "1:05 PM"],
    ["utc", "Jan 8, 2026, 1:05 PM UTC"],
  ])("writes a time as %s", (format, text) => {
    expect(write(NOW, { type: "timestamp", format })).toBe(text);
    expect(write(NOW / 1000, { type: "timestamp", format, unit: "seconds" })).toBe(text);
  });
  it("writes a time in the zone, except in UTC", () => {
    const zone = { type: "timestamp", timeZone: "+03:00" } as const;
    expect(write(NOW, zone)).toBe("Jan 8, 2026, 4:05 PM");
    expect(write(NOW, { ...zone, format: "utc" })).toBe("Jan 8, 2026, 1:05 PM UTC");
  });
  it.each([
    [0, "now"],
    [-5 * 60_000, "5 minutes ago"],
    [3 * 3_600_000, "in 3 hours"],
    [-24 * 3_600_000, "yesterday"],
    [-59.9 * 60_000, "1 hour ago"],
    [-800 * 24 * 3_600_000, "2 years ago"],
  ])("writes %d milliseconds from now as %s", (away, text) => {
    expect(write(NOW + away, { type: "timestamp", format: "relative" })).toBe(text);
  });
  it("shows what is not a time as it is", () => {
    expect(write("soon", { type: "timestamp" })).toBe("soon");
    expect(write(1e20, { type: "timestamp" })).toBe("100000000000000000000");
  });
});

describe("formatters of the app", () => {
  it("get the value, the row and the column", () => {
    const own = {
      full: (value: unknown, row: { b: string }, { timeZone }: FormatColumn) =>
        `${String(value)} ${row.b} ${timeZone}`,
    };
    expect(write("a", { format: "full" }, own, { b: "b" })).toBe("a b UTC");
  });
  it("win from ours, also for a type", () => {
    expect(write(NOW, { type: "timestamp" }, { datetime: () => "mine" })).toBe("mine");
  });
  it("are not asked for an empty value, unless the column is derived", () => {
    const own = { euro: (value: number) => `€${value}` };
    expect(write(null, { format: "euro" }, own)).toBe("");
    expect(write(undefined, { format: "total", derived: true }, { total: () => "5" })).toBe("5");
  });
  it("cannot break the grid", () => {
    errors.length = 0;
    const own = {
      bad: () => {
        throw new Error("oops");
      },
    };
    expect(write("a", { format: "bad" }, own)).toBe("a");
    expect(write("a", { format: "none" })).toBe("a");
    expect(write("a", { format: "constructor" })).toBe("a");
    expect(errors[0]).toContain("oops");
    expect(errors[1]).toContain('"none"');
    expect(errors[2]).toContain('"constructor"');
  });
  it("can have the types of the app", () => {
    expectTypeOf({
      euro: (value: number, row: { id: number }) => `${value}${row.id}`,
    }).toExtend<Formatters>();
    expectTypeOf({ euro: () => 5 }).not.toExtend<Formatters>();
  });
});

describe("time zones", () => {
  it.each([
    ["Europe/Oslo", "Europe/Oslo"],
    ["UTC", "UTC"],
    ["UTC+3", "+03:00"],
    ["GMT-0330", "-03:30"],
    ["utc+05:45", "+05:45"],
    ["+03:00", "+03:00"],
  ])("reads %s as %s", (wanted, zone) => {
    expect(timeZoneOf(wanted)).toEqual({ zone, isKnown: true });
  });
  it.each(["Mars/Base", "UTC+99"])("uses UTC for %s", (wanted) => {
    expect(timeZoneOf(wanted)).toEqual({ zone: "UTC", isKnown: false });
  });
  it("is that of the reader without one", () => {
    const { timeZone } = new Intl.DateTimeFormat().resolvedOptions();
    expect(timeZoneOf("")).toEqual({ zone: timeZone, isKnown: true });
  });
});
