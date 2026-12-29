/** Which rows a data grid draws. */
import { describe, expect, it } from "vitest";

import { offsetFor, rowsInView } from "../src/internal/data-grid/window.js";

const view = { top: 0, height: 100, rowHeight: 10, count: 1000 };

describe("the rows in view", () => {
  it("has a few more on both sides", () => {
    expect(rowsInView(view, 3)).toEqual({ first: 0, last: 12 });
    expect(rowsInView({ ...view, top: 505 }, 3)).toEqual({ first: 47, last: 63 });
  });
  it("stops at the end, also after rows have gone", () => {
    expect(rowsInView({ ...view, top: 9900 }, 3)).toEqual({ first: 987, last: 999 });
    expect(rowsInView({ ...view, top: 9900, count: 5 }, 3)).toEqual({ first: 0, last: 4 });
  });
  it("has none without rows, or before the size is known", () => {
    expect(rowsInView({ ...view, count: 0 }, 3)).toEqual({ first: 0, last: -1 });
    expect(rowsInView({ ...view, rowHeight: 0 }, 3)).toEqual({ first: 0, last: -1 });
  });
  it("scrolls only as far as needed", () => {
    expect(offsetFor(5, view)).toBe(0);
    expect(offsetFor(10, view)).toBe(10);
    expect(offsetFor(2, { ...view, top: 500 })).toBe(20);
  });
});
