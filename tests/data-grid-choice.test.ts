/** Which rows of a data grid are chosen. */
import { describe, expect, it } from "vitest";

import { chosenIn, withAll, withRange } from "../src/internal/data-grid/choice.js";

describe("choosing several rows", () => {
  const keys = [1, 2, 3, 4, 5];
  it("adds or removes all of a range, in either direction", () => {
    expect(withRange([9], keys, { from: 1, to: 3, on: true })).toEqual([9, 2, 3, 4]);
    expect(withRange([9, 2], keys, { from: 3, to: 1, on: true })).toEqual([9, 2, 3, 4]);
    expect(withRange([1, 2, 3], keys, { from: 0, to: 1, on: false })).toEqual([3]);
  });
  it("chooses all, or none when all are, and keeps those that do not show", () => {
    expect(withAll([9, 2], keys)).toEqual([9, 2, 1, 3, 4, 5]);
    expect(withAll([9, 1, 2, 3, 4, 5], keys)).toEqual([9]);
  });
  it("leaves out rows without a key", () => {
    expect(withAll([], [1, undefined, 2])).toEqual([1, 2]);
    expect(withAll([1, 2], [1, undefined, 2])).toEqual([]);
  });
  it("knows whether all are chosen, or some", () => {
    expect(chosenIn(new Set([9]), keys)).toBe("none");
    expect(chosenIn(new Set([1]), keys)).toBe("some");
    expect(chosenIn(new Set(keys), keys)).toBe("all");
    expect(chosenIn(new Set([1]), [])).toBe("none");
  });
});
