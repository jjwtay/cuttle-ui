/** Finding the rows in the data of a data tree. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { indexOf, levelsOf, nearest } from "../src/internal/data-tree/data.js";
import type { DataTreeData, DataTreeRow, Level } from "../src/internal/data-tree/data.js";
import { requestsFor } from "../src/internal/data-tree/requests.js";
import type { Requests } from "../src/internal/data-tree/requests.js";

const harbor: DataTreeRow = { id: "harbor", name: "Harbor" };
const pier: DataTreeRow = { id: "pier", name: "Pier" };
const places: DataTreeRow = { id: "places", name: "Places", children: [harbor, pier] };
const empty: DataTreeRow = { id: "empty", name: "Empty", children: [] };
const DATA = [places, empty];

describe("the rows in the data", () => {
  it("knows the parent and the place of each one", () => {
    const { rows, repeated } = indexOf(DATA);
    expect([...rows.keys()]).toEqual(["places", "harbor", "pier", "empty"]);
    expect(rows.get("pier")).toEqual({ row: pier, parent: places, place: 1, beside: 2 });
    expect(rows.get("empty")).toEqual({ row: empty, parent: undefined, place: 1, beside: 2 });
    expect(repeated).toEqual([]);
  });

  it("only takes the first of two rows with the same id, and says so", () => {
    const { rows, repeated } = indexOf([places, { id: "pier", name: "Another" }]);
    expect(rows.get("pier")?.row).toBe(pier);
    expect(repeated).toEqual(["pier"]);
  });
});

describe("what is closest to a row that no longer shows", () => {
  const { rows } = indexOf(DATA);
  const closest = (id: string, ...shown: readonly string[]): string | undefined =>
    nearest(id, rows, (one) => shown.includes(one));

  it("is the row itself, or the next one beside it", () => {
    expect(closest("harbor", "places", "harbor", "pier")).toBe("harbor");
    expect(closest("harbor", "places", "pier", "empty")).toBe("pier");
  });
  it("is the one around it after that, and then the one beside that", () => {
    expect(closest("pier", "places", "harbor", "empty")).toBe("places");
    expect(closest("pier", "empty")).toBe("empty");
  });
  it("is nothing when there is none", () => {
    expect(closest("empty", "places")).toBeUndefined();
    expect(closest("unknown", "places")).toBeUndefined();
  });
});

/** A list with holes in it, as an app makes it when only some rows have come. */
const withHoles = (rows: Readonly<Record<number, string>>): DataTreeRow[] => {
  const list: DataTreeRow[] = [];
  for (const [place, id] of Object.entries(rows)) list[Number(place)] = { id, name: id };
  return list;
};
const levels = (
  data: DataTreeData,
  more: {
    readonly total?: number;
    readonly open?: readonly string[];
    readonly pageSize?: number;
    readonly pages?: ReadonlyMap<string | undefined, number>;
  } = {},
): readonly Level[] =>
  levelsOf({
    data,
    total: more.total,
    index: indexOf(data, more.total).rows,
    open: new Set(more.open),
    pageSize: more.pageSize ?? 2,
    pages: more.pages ?? new Map(),
  });
const write = ({ parent, page, places: shown }: Level): string => {
  const rows = shown.map((one) => (typeof one === "number" ? `?${one}` : one.row.id));
  return `${parent?.id ?? "top"} ${page.page}/${page.pages}: ${rows.join(" ")}`;
};
/** One page of a row with six in it. */
const at = (page: number, rows: Readonly<Record<number, string>>): readonly Level[] =>
  levels([{ id: "s", name: "S", total: 6, children: withHoles(rows) }], {
    open: ["s"],
    pageSize: 3,
    pages: new Map([["s", page]]),
  });
const asked = ({ ask }: Requests): string[] =>
  ask.map(({ level, first, last }) => `${level.parent?.id} ${first}-${last}`);

describe("the rows that show in a data tree", () => {
  const folder: DataTreeRow = {
    id: "f",
    name: "F",
    children: withHoles({ 0: "a", 1: "b", 2: "c" }),
  };

  it("are one page of each open parent", () => {
    const data = [folder, ...withHoles({ 0: "x", 1: "y" })];
    expect(levels(data).map(write)).toEqual(["top 1/2: f x"]);
    expect(levels(data, { open: ["f"] }).map(write)).toEqual(["top 1/2: f x", "f 1/2: a b"]);
    const pages = new Map([["f", 2]]);
    expect(levels(data, { open: ["f"], pages }).map(write)).toEqual(["top 1/2: f x", "f 2/2: c"]);
    // What is in a row on another page does not show either.
    expect(levels(data, { open: ["f"], pages: new Map([[undefined, 2]]) }).map(write)).toEqual([
      "top 2/2: y",
    ]);
  });

  it("are all of them without a size, and the last page when there are fewer pages now", () => {
    expect(levels([folder], { open: ["f"], pageSize: 0 }).map(write)).toEqual([
      "top 1/1: f",
      "f 1/1: a b c",
    ]);
    const pages = new Map([["f", 9]]);
    expect(levels([folder], { open: ["f"], pages }).map(write)[1]).toBe("f 2/2: c");
  });

  it("have a place for those that are still to come", () => {
    const some = { id: "s", name: "S", total: 5, children: withHoles({ 1: "b", 2: "c" }) };
    const look = (page: number): string | undefined =>
      levels([some], { open: ["s"], pages: new Map([["s", page]]) }).map(write)[1];
    expect([look(1), look(2), look(3)]).toEqual(["s 1/3: ?0 b", "s 2/3: c ?3", "s 3/3: ?4"]);
    expect(levels([], { total: 3 }).map(write)).toEqual(["top 1/2: ?0 ?1"]);
    // Each row says its place among all of them.
    expect(indexOf([some]).rows.get("c")).toMatchObject({ place: 2, beside: 5 });
  });

  it("never lose rows to a total that is too low", () => {
    expect(levels([{ ...folder, total: 1 }], { open: ["f"] }).map(write)[1]).toBe("f 1/2: a b");
  });
});

describe("asking for rows that are still to come", () => {
  it("asks once for what is missing on the page", () => {
    const first = requestsFor(new Map(), at(1, { 1: "b" }));
    expect(asked(first)).toEqual(["s 0-2"]);
    // Also when a part of it has come, or the data changes for another reason.
    const second = requestsFor(first.open, at(1, { 0: "a", 1: "b" }));
    expect([asked(second), second.done]).toEqual([[], []]);
    const third = requestsFor(second.open, at(1, { 0: "a", 1: "b", 2: "c" }));
    expect(asked(third)).toEqual([]);
    expect(third.done.map(({ parent }) => parent?.id)).toEqual(["s"]);
    expect(third.open.size).toBe(0);
  });

  it("asks again on a page that the reader comes back to", () => {
    const first = requestsFor(new Map(), at(1, {}));
    const second = requestsFor(first.open, at(2, {}));
    expect(asked(second)).toEqual(["s 3-5"]);
    expect(second.done).toEqual([]);
    expect(asked(requestsFor(second.open, at(1, {})))).toEqual(["s 0-2"]);
  });

  it("is not done when the reader went to a page that has all rows", () => {
    const { open } = requestsFor(new Map(), at(1, { 3: "d", 4: "e", 5: "f" }));
    expect(requestsFor(open, at(2, { 3: "d", 4: "e", 5: "f" })).done).toEqual([]);
  });
});

it("takes the types of an app, and rows with more in them", () => {
  interface Place {
    readonly id: string;
    readonly name: string;
    readonly color: string;
    readonly children?: readonly Place[];
  }
  expectTypeOf<readonly Place[]>().toExtend<DataTreeData>();
  const data: DataTreeData = [
    { id: "a", name: "A", color: "red", children: [{ id: "b", name: "B", color: "blue" }] },
  ];
  expect(data).toHaveLength(1);
  // A screen reader needs the name.
  expectTypeOf<readonly { readonly id: string }[]>().not.toExtend<DataTreeData>();
});
