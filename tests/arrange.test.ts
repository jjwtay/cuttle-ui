/** Where things go in a row or a list while one of them is dragged. */
import { describe, expect, it } from "vitest";

import { edgeSpeed, limited, placeFor, shiftsTo } from "../src/internal/arrange.js";

/** Three of 100, 50 and 200 pixels, beside each other. */
const slots = [
  { start: 0, size: 100 },
  { start: 100, size: 50 },
  { start: 150, size: 200 },
];

describe("the place of what is dragged", () => {
  it("is its own until it is over the middle of another one", () => {
    expect(placeFor(slots, 0, 0)).toBe(0);
    expect(placeFor(slots, 0, 25)).toBe(0);
    expect(placeFor(slots, 0, 26)).toBe(1);
    expect(placeFor(slots, 0, 150)).toBe(1);
    expect(placeFor(slots, 0, 151)).toBe(2);
    expect(placeFor(slots, 2, -24)).toBe(2);
    expect(placeFor(slots, 2, -26)).toBe(1);
    expect(placeFor(slots, 2, -101)).toBe(0);
  });
  it("can be the first and the last one, also for something wide that stays within the others", () => {
    expect(placeFor(slots, 2, limited(slots, 2, -9999))).toBe(0);
    expect(placeFor(slots, 0, limited(slots, 0, 9999))).toBe(2);
  });
  it("never goes past the first or the last one", () => {
    expect(limited(slots, 1, -9999)).toBe(-100);
    expect(limited(slots, 1, 9999)).toBe(200);
    expect(limited(slots, 1, 30)).toBe(30);
  });
});

describe("how far the others slide", () => {
  it("makes room for what comes, whatever its size", () => {
    expect(shiftsTo(slots, [1, 2, 0])).toEqual([250, -100, -100]);
    expect(shiftsTo(slots, [2, 0, 1])).toEqual([200, 200, -150]);
    expect(shiftsTo(slots, [0, 1, 2])).toEqual([0, 0, 0]);
  });
  it("keeps the room between them", () => {
    const apart = [
      { start: 10, size: 20 },
      { start: 38, size: 40 },
    ];
    expect(shiftsTo(apart, [1, 0])).toEqual([48, -28]);
  });
});

describe("scrolling at an edge", () => {
  it("is faster closer to it, and nothing in the middle", () => {
    expect(edgeSpeed(200, 0, 400)).toBe(0);
    expect(edgeSpeed(390, 0, 400)).toBeGreaterThan(edgeSpeed(370, 0, 400));
    expect(edgeSpeed(370, 0, 400)).toBeGreaterThan(0);
    expect(edgeSpeed(10, 0, 400)).toBe(-edgeSpeed(390, 0, 400));
    expect(edgeSpeed(900, 0, 400)).toBe(edgeSpeed(400, 0, 400));
  });
});
