/** Where a row of a data tree can go, and what an app hears of it. */
import { describe, expect, it } from "vitest";

import type { CheckLists } from "../src/internal/data-tree/checks.js";
import { indexOf } from "../src/internal/data-tree/data.js";
import type { DataTreeData, DataTreeRow } from "../src/internal/data-tree/data.js";
import { accepts, foldersFor, moveOf } from "../src/internal/data-tree/moves.js";
import type { CanMove, DataTreeMoveDetail } from "../src/internal/data-tree/moves.js";

const row = (id: string, children?: readonly DataTreeRow[], total?: number): DataTreeRow => ({
  id,
  name: id,
  ...(children && { children }),
  ...(total !== undefined && { total }),
});
const DATA: DataTreeData = [
  row("north", [row("a"), row("b"), row("c"), row("inner", [row("d")])]),
  row("south", []),
  row("note"),
];
const LINKED = { independent: false, endsOnly: false };

interface Wanted {
  readonly data?: DataTreeData;
  readonly total?: number;
  /** What is checked before the dash, and what in that is not after it. */
  readonly lists?: string;
  readonly canMove?: CanMove;
}
/** Such as `a > south 0`. Without a parent, it is the top. */
const move = (text: string, wanted: Wanted = {}): DataTreeMoveDetail | undefined => {
  const { data = DATA, total, lists, canMove } = wanted;
  const [id = "", to = ""] = text.split(" > ");
  const [parent, place] = to.includes(" ") ? to.split(" ") : [undefined, to];
  const [checked = [], unchecked = []] = (lists ?? "")
    .split("-")
    .map((ids) => ids.split(" ").filter(Boolean));
  const { rows } = indexOf(data, total);
  return moveOf({
    data,
    total,
    index: rows,
    id,
    into: parent === undefined ? undefined : rows.get(parent)?.row,
    place: Number(place),
    canMove,
    checks: lists === undefined ? undefined : { lists: { checked, unchecked }, rules: LINKED },
  });
};
const names = (rows: readonly (DataTreeRow | undefined)[]): (string | undefined)[] =>
  rows.map((one) => one?.id);
/** Where it was, where it goes, and between which rows. */
const told = (detail: DataTreeMoveDetail | undefined): string | undefined => {
  if (!detail) return undefined;
  const { after, before, index, items, parents } = detail;
  const from = items.map((one) => `${[...names(one.parents), one.row.id].join("/")}:${one.index}`);
  return `${from.join()} > ${[...names(parents), ""].join("/")}${index} (${before?.id}, ${after?.id})`;
};
const write = ({ checked, unchecked }: CheckLists): string =>
  `${checked.join(" ")} - ${unchecked.join(" ")}`.trim();

describe("where a row goes", () => {
  it("is its place afterwards, with the rows beside it", () => {
    expect(told(move("a > north 2"))).toBe("north/a:0 > north/2 (c, inner)");
    expect(told(move("c > north 0"))).toBe("north/c:2 > north/0 (undefined, a)");
    expect(told(move("a > south 0"))).toBe("north/a:0 > south/0 (undefined, undefined)");
    expect(told(move("d > 1"))).toBe("north/inner/d:0 > 1 (north, south)");
    expect(told(move("note > inner 1"))).toBe("note:2 > north/inner/1 (d, undefined)");
  });

  it("is never outside of the rows that there are", () => {
    expect(told(move("a > north 99"))).toBe("north/a:0 > north/3 (inner, undefined)");
    expect(told(move("c > north -5"))).toBe("north/c:2 > north/0 (undefined, a)");
  });

  it("is nowhere when it is there already, or when there is no such row", () => {
    expect(move("a > north 0")).toBeUndefined();
    expect(move("inner > north 3")).toBeUndefined();
    expect(move("nobody > north 0")).toBeUndefined();
  });

  it("has the objects of the app", () => {
    const detail = move("a > south 0");
    expect(detail?.items[0]?.row).toBe(DATA[0]?.children?.[0]);
    expect(detail?.parents[0]).toBe(DATA[1]);
  });

  it("can be among rows that are still to come, which are not known", () => {
    const data = [row("north", [row("a"), row("b")], 3200), row("south", undefined, 40)];
    expect(told(move("a > north 3199", { data }))).toBe(
      "north/a:0 > north/3199 (undefined, undefined)",
    );
    expect(told(move("a > north 1", { data }))).toBe("north/a:0 > north/1 (b, undefined)");
    expect(told(move("a > south 0", { data }))).toBe("north/a:0 > south/0 (undefined, undefined)");
    expect(told(move("north > 1", { data, total: 9 }))).toBe("north:0 > 1 (south, undefined)");
    expect(told(move("north > 8", { data, total: 9 }))).toBe("north:0 > 8 (undefined, undefined)");
  });
});

/** The rows that one can go into. */
const into = (id: string, canMove?: CanMove): string[] => {
  const { rows } = indexOf(DATA);
  return [...rows.values()]
    .filter((one) => accepts({ index: rows, id, into: one.row, canMove }))
    .map((one) => one.row.id);
};

describe("what a row can go into", () => {
  it("is each row that can have rows in it, but not itself or what is in it", () => {
    expect(into("a")).toEqual(["north", "inner", "south"]);
    expect(into("north")).toEqual(["south"]);
    expect(move("north > inner 0")).toBeUndefined();
    expect(move("a > note 0")).toBeUndefined();
  });

  it("can be less for the app, also in its own parent, and never more", () => {
    const asked: string[] = [];
    const canMove: CanMove = (one, parent) => {
      asked.push(`${one.id} ${parent?.id}`);
      return parent?.id !== "south";
    };
    expect(into("inner", canMove)).toEqual(["north"]);
    // Not about itself, or about a row without children. An empty list says that it can have some.
    expect(asked).toEqual(["inner north", "inner south"]);
    expect(move("a > south 0", { canMove })).toBeUndefined();
    expect(move("a > 0", { canMove })).toBeDefined();
    expect(asked).toContain("a undefined");
    expect(move("a > north 1", { canMove: () => false })).toBeUndefined();
  });

  it("can be listed, with what is around it", () => {
    const list = (rows: DataTreeData): unknown[] =>
      rows.map(({ children, disabled, id }) => [
        disabled ? `(${id})` : id,
        ...(children ? list(children) : []),
      ]);
    const { rows } = indexOf(DATA);
    const folders = (id: string, canMove?: CanMove): unknown[] =>
      list(foldersFor({ data: DATA, index: rows, id, canMove }));
    expect(folders("a")).toEqual([["north", ["inner"]], ["south"]]);
    expect(folders("inner")).toEqual([["north"], ["south"]]);
    expect(folders("a", (_, parent) => parent?.id === "inner")).toEqual([["(north)", ["inner"]]]);
  });
});

describe("what is checked after a move", () => {
  it("is the same for the row, whatever is around it there", () => {
    // It was checked with its parent, and still is.
    const out = move("a > south 0", { lists: "north" });
    expect(out && write(out)).toBe("north a -");
    const unchecked = move("note > north 0", { lists: "north" });
    expect(unchecked && write(unchecked)).toBe("north - note");
    // Nothing to say about one that fits.
    const same = move("a > south 0", { lists: "" });
    expect(same && write(same)).toBe("-");
    const both = move("a > south 0", { lists: "north south" });
    expect(both && write(both)).toBe("north south -");
  });

  it("is the same when the lists were not the shortest", () => {
    const data = [row("north", [row("a"), row("b")]), row("note")];
    const detail = move("note > north 0", { data, lists: "a b note" });
    expect(detail && write(detail)).toBe("north note -");
  });

  it("is half for a row of which some are checked, as it was", () => {
    const detail = move("inner > south 0", {
      data: [row("north", [row("inner", [row("d"), row("e")])]), row("south", [])],
      lists: "north - d",
    });
    expect(detail && write(detail)).toBe("north inner - d");
    expect(detail?.changes.map(({ row: one, state }) => [one.id, state])).toEqual([
      // Nothing is in it any longer, and it was checked itself.
      ["north", true],
      ["south", "mixed"],
    ]);
  });

  it("says which rows around it change", () => {
    const states = (text: string, lists: string): unknown =>
      move(text, { lists })?.changes.map(({ row: one, state }) => `${one.id} ${String(state)}`);
    expect(states("a > south 0", "a")).toEqual(["north false", "south true"]);
    expect(states("a > south 0", "north")).toEqual(["south true"]);
    expect(states("a > 0", "b c inner")).toEqual(["north true"]);
    expect(states("a > north 2", "a")).toEqual([]);
    expect(move("a > south 0")?.changes).toEqual([]);
  });

  it("has the rows of the app there, and not ours", () => {
    expect(move("a > south 0", { lists: "a" })?.changes[1]?.row).toBe(DATA[1]);
  });

  it("does not change the data", () => {
    const before = structuredClone(DATA);
    move("a > south 0", { lists: "a" });
    expect(DATA).toEqual(before);
  });
});
