/** Moving a column for the reader, in the state. */
import { describe, expect, it } from "vitest";

import { canMove, moved } from "../src/internal/data-grid/order.js";
import type { MovableColumn } from "../src/internal/data-grid/order.js";

const column = (key: string, more: Partial<MovableColumn> = {}): MovableColumn => ({
  key,
  canShow: true,
  side: undefined,
  ...more,
});
const plain = [column("a"), column("b"), column("c")];

describe("moving a column by one place", () => {
  it("changes places with the one before it, or after it", () => {
    expect(moved({}, plain, "b", -1)).toEqual({ columnOrder: ["b", "a", "c"] });
    expect(moved({}, plain, "b", 1)).toEqual({ columnOrder: ["a", "c", "b"] });
  });
  it("changes nothing at the ends, or for a column that is not there", () => {
    const state = { sort: { a: 1 } } as const;
    expect(moved(state, plain, "a", -1)).toBe(state);
    expect(moved(state, plain, "c", 1)).toBe(state);
    expect(moved(state, plain, "gone", 1)).toBe(state);
  });
  it("leaves the rest of the state alone", () => {
    const state = { sort: { a: 1 }, pinned: { c: "end" }, columnOrder: ["a"] } as const;
    expect(moved(state, plain, "a", 1)).toEqual({ ...state, columnOrder: ["b", "a", "c"] });
  });
  it("stays among the columns at the same edge", () => {
    const columns = [column("a"), column("b", { side: "start" }), column("c"), column("d")];
    expect(canMove(columns, "b", -1)).toBe(false);
    expect(canMove(columns, "b", 1)).toBe(false);
    expect(canMove(columns, "a", 1)).toBe(true);
    // Over the pinned one, which is somewhere else on the screen.
    expect(moved({}, columns, "c", -1)).toEqual({ columnOrder: ["c", "a", "b", "d"] });
  });
  it("goes over a column that has nothing to show, because the menu does not have it", () => {
    const columns = [column("a"), column("address", { canShow: false }), column("c")];
    expect(moved({}, columns, "c", -1)).toEqual({ columnOrder: ["c", "a", "address"] });
  });
});
