import { describe, expect, it } from "vitest";

import { isHeadingTo } from "../src/internal/menu/triangle.js";
import { indexAfter, Typeahead } from "../src/internal/popup/list-keys.js";
import { place } from "../src/internal/popup/position.js";
import type { Placement } from "../src/internal/popup/position.js";

const PLACEMENT: Placement = {
  anchor: { left: 100, top: 100, width: 50, height: 20 },
  popup: { width: 80, height: 60 },
  view: { width: 400, height: 300 },
  side: "bottom",
  align: "start",
  gap: 4,
};

describe("the place of a popup", () => {
  it("is on the side that was asked for, lined up with its anchor", () => {
    expect(place(PLACEMENT)).toMatchObject({ side: "bottom", left: 100, top: 124 });
    expect(place({ ...PLACEMENT, align: "end" }).left).toBe(70);
    expect(place({ ...PLACEMENT, align: "center" }).left).toBe(85);
    expect(place({ ...PLACEMENT, side: "right" })).toMatchObject({ left: 154, top: 100 });
  });

  it("is on the other side when only that has room", () => {
    const low = { ...PLACEMENT, anchor: { ...PLACEMENT.anchor, top: 260 } };
    expect(place(low)).toMatchObject({ side: "top", top: 196 });
    const right = {
      ...PLACEMENT,
      anchor: { ...PLACEMENT.anchor, left: 330 },
      side: "right",
    } as const;
    expect(place(right)).toMatchObject({ side: "left", left: 246 });
  });

  it("stays in the window, and says how high it can be", () => {
    const edge = { ...PLACEMENT, anchor: { ...PLACEMENT.anchor, left: 380 } };
    expect(place(edge).left).toBe(312);
    const tall = place({ ...PLACEMENT, popup: { width: 80, height: 900 } });
    expect(tall).toMatchObject({ side: "bottom", maxHeight: 168 });
  });

  it("keeps away from the edges that a phone needs for itself", () => {
    const safe = { top: 50, bottom: 30, inline: 20 };
    const tall = place({ ...PLACEMENT, safe, popup: { width: 80, height: 900 } });
    expect(tall).toMatchObject({ side: "bottom", maxHeight: 138 });
    const edge = { ...PLACEMENT, safe, anchor: { ...PLACEMENT.anchor, left: 380 } };
    expect(place(edge).left).toBe(292);
    const beside = place({ ...PLACEMENT, safe, side: "right", popup: { width: 80, height: 900 } });
    expect(beside).toMatchObject({ top: 58, maxHeight: 204 });
  });
});

describe("the keys of a list", () => {
  it("go around", () => {
    expect(
      ["ArrowDown", "ArrowUp", "Home", "End", "x"].map((key) => indexAfter(key, 0, 3)),
    ).toEqual([1, 2, 0, 2, undefined]);
    expect(indexAfter("ArrowUp", -1, 3)).toBe(2);
    expect(indexAfter("ArrowDown", 0, 0)).toBeUndefined();
  });

  it("find an item by the start of its text", () => {
    const texts = ["Apple", "Banana", "Blueberry", "Cherry"];
    const typeahead = new Typeahead();
    expect(typeahead.find("b", { texts, current: 0, now: 0 })).toBe(1);
    expect(typeahead.find("l", { texts, current: 1, now: 100 })).toBe(2);
    expect(typeahead.find("b", { texts, current: 1, now: 2000 })).toBe(2);
    expect(typeahead.find("b", { texts, current: 2, now: 2100 })).toBe(1);
    expect(typeahead.find("Enter", { texts, current: 0, now: 5000 })).toBeUndefined();
  });
});

it("knows when the mouse goes to a submenu, across other items", () => {
  const submenu = { left: 200, right: 300, top: 0, bottom: 200 };
  expect(isHeadingTo(submenu, { x: 100, y: 10 }, { x: 150, y: 60 })).toBe(true);
  expect(isHeadingTo(submenu, { x: 100, y: 10 }, { x: 101, y: 60 })).toBe(false);
  const left = { left: 0, right: 80, top: 0, bottom: 200 };
  expect(isHeadingTo(left, { x: 150, y: 10 }, { x: 110, y: 40 })).toBe(true);
});
