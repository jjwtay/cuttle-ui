/** Where a dragged row of a data tree would go. */
import { describe, expect, it } from "vitest";

import { indexOf } from "../src/internal/data-tree/data.js";
import type { DataTreeData } from "../src/internal/data-tree/data.js";
import { dropAt, opensAt } from "../src/internal/data-tree/drop.js";
import type { CanMove } from "../src/internal/data-tree/moves.js";

const DATA: DataTreeData = [
  {
    id: "north",
    name: "North",
    children: [
      { id: "a", name: "A" },
      { id: "b", name: "B" },
      { id: "c", name: "C" },
    ],
  },
  { id: "south", name: "South", children: [] },
  { id: "far", name: "Far", total: 9 },
  { id: "note", name: "Note" },
];
const index = indexOf(DATA).rows;

/** Such as `a > north 2 after`, with the place afterwards. `=` is for where it is already. */
const drop = (
  id: string,
  over: string,
  part: number,
  { canMove, isOpen = false }: { readonly canMove?: CanMove; readonly isOpen?: boolean } = {},
): string | undefined => {
  const found = dropAt({ index, id, canMove }, { over, part, isOpen });
  return (
    found && `${found.into?.id ?? "top"} ${found.place} ${found.side}${found.isSame ? " =" : ""}`
  );
};

const onlyIn: CanMove = (_, into) => into?.id === "south";
const onlyTop: CanMove = (_, into) => into === undefined;
const notNorth: CanMove = (_, into) => into?.id !== "north";
const opens = (id: string, over: string, part = 0.5, isOpen = false): boolean =>
  opensAt({ index, id, canMove: undefined }, { over, part, isOpen });

describe("where a dragged row goes", () => {
  it("is above or below a row that has no others in it", () => {
    expect([drop("c", "a", 0.1), drop("c", "a", 0.49)]).toEqual([
      "north 0 before",
      "north 0 before",
    ]);
    expect([drop("c", "a", 0.5), drop("c", "a", 0.9)]).toEqual(["north 1 after", "north 1 after"]);
    expect(drop("note", "b", 0.9)).toBe("north 2 after");
  });

  it("is its place afterwards, when it comes from above in the same parent", () => {
    expect(drop("a", "c", 0.1)).toBe("north 1 before");
    expect(drop("a", "c", 0.9)).toBe("north 2 after");
  });

  it("is where it is already, beside itself", () => {
    expect([drop("b", "b", 0.2), drop("b", "b", 0.8)]).toEqual([
      "north 1 before =",
      "north 1 after =",
    ]);
    expect([drop("b", "a", 0.8), drop("b", "c", 0.2)]).toEqual([
      "north 1 after =",
      "north 1 before =",
    ]);
  });

  it("is in a row that can have others, in the middle of it, as the first", () => {
    expect(drop("a", "south", 0.5)).toBe("south 0 inside");
    expect(drop("a", "far", 0.5)).toBe("far 0 inside");
    expect([drop("a", "south", 0.1), drop("a", "south", 0.9)]).toEqual([
      "top 1 before",
      "top 2 after",
    ]);
  });

  it("is in an open row, also at its lower edge, because its first row comes next", () => {
    expect(drop("note", "north", 0.9, { isOpen: true })).toBe("north 0 inside");
    expect(drop("note", "north", 0.1, { isOpen: true })).toBe("top 0 before");
    expect(drop("a", "north", 0.9, { isOpen: true })).toBe("north 0 inside =");
  });

  it("is never in itself, or in what is in it", () => {
    expect(drop("north", "north", 0.5)).toBe("top 0 after =");
    expect(drop("north", "a", 0.5)).toBeUndefined();
  });

  it("is only where the app allows it", () => {
    // All of the row is for what is in it, when nothing can go beside it.
    expect(drop("a", "south", 0.02, { canMove: onlyIn })).toBe("south 0 inside");
    expect(drop("a", "b", 0.5, { canMove: onlyIn })).toBeUndefined();
    expect(drop("a", "south", 0.49, { canMove: onlyTop })).toBe("top 1 before");
    expect(drop("a", "south", 0.51, { canMove: onlyTop })).toBe("top 2 after");
    expect(drop("a", "south", 0.5, { canMove: () => false })).toBeUndefined();
  });

  it("is nowhere on a row that is gone", () => {
    expect(drop("gone", "a", 0.5)).toBeUndefined();
    expect(drop("a", "gone", 0.5)).toBeUndefined();
  });
});

describe("what opens when a row is held over it", () => {
  it("is a closed row with others in it, also when those are still to come", () => {
    expect([opens("note", "north"), opens("note", "far")]).toEqual([true, true]);
    expect([opens("note", "south"), opens("north", "note")]).toEqual([false, false]);
    expect([opens("note", "north", 0.5, true), opens("north", "north")]).toEqual([false, false]);
  });

  it("is not that row when the pointer is at its edge, on its way past it", () => {
    expect([opens("note", "north", 0.1), opens("note", "north", 0.9)]).toEqual([false, false]);
  });

  it("is also a row that cannot have it, because what is in there may", () => {
    expect(
      opensAt(
        { index, id: "note", canMove: notNorth },
        { over: "north", part: 0.5, isOpen: false },
      ),
    ).toBe(true);
  });
});
