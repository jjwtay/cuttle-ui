/** Pinning a column for the reader, in the state. */
import { describe, expect, it } from "vitest";

import { nextPin, pinnedSide } from "../src/internal/data-grid/pins.js";
import type { GridState } from "../src/internal/data-grid/state.js";
import { isArranged, withoutArrangement } from "../src/internal/data-grid/visible.js";

const plain = { key: "a", settings: {} };
const atStart = { key: "a", settings: { pinned: "start" } } as const;

/** The state after each press, and where the column is then. */
const presses = (
  column: typeof plain | typeof atStart,
  count: number,
): readonly (readonly [GridState, string | undefined])[] => {
  let state: GridState = {};
  return Array.from({ length: count }, () => {
    state = nextPin(state, column);
    return [state, pinnedSide(column, state.pinned)] as const;
  });
};

describe("pinning with the button", () => {
  it("goes to the start, to the end, and back, and then keeps nothing", () => {
    expect(presses(plain, 3)).toEqual([
      [{ pinned: { a: "start" } }, "start"],
      [{ pinned: { a: "end" } }, "end"],
      [{}, undefined],
    ]);
  });
  it("only keeps what is different from the settings of the app", () => {
    expect(presses(atStart, 3)).toEqual([
      [{ pinned: { a: "end" } }, "end"],
      [{ pinned: { a: "none" } }, undefined],
      [{}, "start"],
    ]);
  });
  it("leaves the rest of the state, and other columns, alone", () => {
    const state = { sort: { b: 1 }, pinned: { b: "end" } } as const;
    expect(nextPin(state, plain)).toEqual({ sort: { b: 1 }, pinned: { b: "end", a: "start" } });
  });
  it("does not follow the state when the app has turned it off, or when it is nonsense", () => {
    const fixed = { key: "a", settings: { pinned: "start", pinnable: false } } as const;
    expect(pinnedSide(fixed, { a: "none" })).toBe("start");
    expect(pinnedSide(atStart, JSON.parse('{ "a": "left" }'))).toBe("start");
  });
  it("is part of what goes back to default", () => {
    const state = { sort: { b: 1 }, pinned: { a: "start" } } as const;
    expect(isArranged(state)).toBe(true);
    expect(withoutArrangement(state)).toEqual({ sort: { b: 1 } });
  });
});
