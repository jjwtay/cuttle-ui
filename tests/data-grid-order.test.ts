/** The order of the columns, and moving one of them. */
import { describe, expect, it } from "vitest";

import { canMove, moved, movedTo, orderOf } from "../src/internal/data-grid/order.js";
import type { MovableColumn } from "../src/internal/data-grid/order.js";

const column = (key: string, place: number, more: Partial<MovableColumn> = {}): MovableColumn => ({
  key,
  place,
  canShow: true,
  side: undefined,
  ...more,
});
const plain = [column("a", 0), column("b", 1), column("c", 2)];

describe("the order of all columns", () => {
  it("has those that are named first, and then the others as they come in the data", () => {
    expect(orderOf([column("c", 2), column("b", 1), column("a", 0)], ["b"])).toEqual([
      "b",
      "a",
      "c",
    ]);
  });
  it("has each column once, and none that is gone", () => {
    expect(orderOf(plain, ["c", "gone", "a", "c"])).toEqual(["c", "a", "b"]);
  });
  it("has the checkboxes where the page has put them, and otherwise not", () => {
    expect(orderOf(plain, ["a", "$choose"])).toEqual(["a", "$choose", "b", "c"]);
    expect(orderOf(plain, [])).not.toContain("$choose");
  });
});

describe("moving a column by one place", () => {
  const order = ["a", "b", "c"];
  it("changes places with the one before it, or after it", () => {
    expect(moved(order, plain, "b", -1)).toEqual(["b", "a", "c"]);
    expect(moved(order, plain, "b", 1)).toEqual(["a", "c", "b"]);
  });
  it("changes nothing at the ends, or for a column that is not there", () => {
    expect(moved(order, plain, "a", -1)).toBe(order);
    expect(moved(order, plain, "c", 1)).toBe(order);
    expect(moved(order, plain, "gone", 1)).toBe(order);
  });
  it("stays among the columns at the same edge", () => {
    const columns = [
      column("a", 0),
      column("b", 1, { side: "start" }),
      column("c", 2),
      column("d", 3),
    ];
    expect(canMove(columns, "b", -1)).toBe(false);
    expect(canMove(columns, "b", 1)).toBe(false);
    expect(canMove(columns, "a", 1)).toBe(true);
    // Over the pinned one, which is somewhere else on the screen.
    expect(moved(["a", "b", "c", "d"], columns, "c", -1)).toEqual(["c", "a", "b", "d"]);
  });
  it("goes over a column that has nothing to show, because the menu does not have it", () => {
    const columns = [column("a", 0), column("address", 1, { canShow: false }), column("c", 2)];
    expect(moved(["a", "address", "c"], columns, "c", -1)).toEqual(["c", "a", "address"]);
  });
  it("leaves the checkboxes where they are", () => {
    expect(moved(["a", "$choose", "b", "c"], plain, "b", -1)).toEqual(["b", "$choose", "a", "c"]);
  });
});

describe("moving a column to any place", () => {
  const order = ["a", "hidden", "b", "c", "d"];
  const columns = [column("a", 0), column("b", 2), column("c", 3), column("d", 4)];
  it("puts it beside the one that it has passed", () => {
    expect(movedTo(order, columns, "a", 2)).toEqual(["hidden", "b", "c", "a", "d"]);
    expect(movedTo(order, columns, "d", 1)).toEqual(["a", "hidden", "d", "b", "c"]);
    expect(movedTo(order, columns, "d", 0)).toEqual(["d", "a", "hidden", "b", "c"]);
  });
  it("changes nothing at its own place, or outside", () => {
    expect(movedTo(order, columns, "b", 1)).toBe(order);
    expect(movedTo(order, columns, "b", 9)).toBe(order);
    expect(movedTo(order, columns, "b", -1)).toBe(order);
  });
});
