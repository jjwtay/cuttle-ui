/** Which rows a data grid asks a server for. */
import { describe, expect, it } from "vitest";

import { isWhole, missingRanges } from "../src/internal/data-grid/blocks.js";

const loaded =
  (...ranges: readonly (readonly [number, number])[]) =>
  (index: number): boolean =>
    ranges.some(([first, last]) => index >= first && index <= last);

describe("the rows to ask for", () => {
  it.each([
    ["the block that is in view", 0, 14, 1000, loaded(), [[0, 49]]],
    ["blocks beside each other at once", 40, 120, 1000, loaded(), [[0, 149]]],
    ["no more than there are", 40, 69, 70, loaded(), [[0, 69]]],
    ["nothing that is there", 0, 14, 1000, loaded([0, 49]), []],
    ["only the block that is missing", 40, 60, 1000, loaded([0, 49]), [[50, 99]]],
    [
      "the two sides of what is there",
      40,
      110,
      1000,
      loaded([50, 99]),
      [
        [0, 49],
        [100, 149],
      ],
    ],
    ["a block again when a row of it is missing", 0, 14, 1000, loaded([0, 9], [11, 49]), [[0, 49]]],
    ["nothing without rows", 0, 14, 0, loaded(), []],
  ])("are %s", (_, first, last, count, has, expected) => {
    expect(missingRanges({ first, last, count, size: 50, has })).toEqual(
      expected.map(([from, to]) => ({ first: from, last: to })),
    );
  });
});

describe("whether all rows are there", () => {
  it("knows of a row that is still to come", () => {
    const rows: (object | undefined)[] = [{}, {}];
    expect(isWhole(rows)).toBe(true);
    rows.length = 3;
    expect(isWhole(rows)).toBe(false);
    expect(isWhole([])).toBe(true);
  });
});
