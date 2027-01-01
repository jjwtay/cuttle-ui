/** Finding the rows in the data of a data tree. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { indexOf, nearest } from "../src/internal/data-tree/data.js";
import type { DataTreeData, DataTreeRow } from "../src/internal/data-tree/data.js";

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
