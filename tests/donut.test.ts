/** The parts of a donut, and their paths. */
import { describe, expect, it } from "vitest";

import { partsOf } from "../src/internal/donut/parts.js";
import { slicePaths } from "../src/internal/d3-shape.js";

const COSTS = [
  { label: "Salaries", value: 60 },
  { label: "Travel", value: 4 },
  { label: "Rent", value: 33 },
  { label: "Phone", value: 3 },
];
const settings = { otherBelow: 0, other: "Other", language: "en" };

describe("the parts of a donut", () => {
  it("each have their share, in the order of the app", () => {
    const { parts, total } = partsOf(COSTS, settings);
    expect(total).toBe(100);
    expect(parts.map(({ label, share }) => `${label} ${share}`)).toEqual([
      "Salaries 60%",
      "Travel 4%",
      "Rent 33%",
      "Phone 3%",
    ]);
    expect(parts[1]?.segments).toEqual([COSTS[1]]);
  });

  it("go together when they are small, as the last one", () => {
    const { parts, total } = partsOf(COSTS, { ...settings, otherBelow: 5 });
    expect(total).toBe(100);
    expect(parts.map(({ label, value, names }) => ({ label, value, names }))).toEqual([
      { label: "Salaries", value: 60, names: "" },
      { label: "Rent", value: 33, names: "" },
      { label: "Other", value: 7, names: "Travel, Phone" },
    ]);
    expect(parts[2]?.segments).toEqual([COSTS[1], COSTS[3]]);
    // Rent keeps its color, and that of the others is no color of a series.
    expect(parts.map(({ at }) => at)).toEqual([0, 2, 1]);
    expect(parts[2]?.color).toBe("var(--cuttle-color-on-surface-muted)");
  });

  it("do not go together when there is only a single small one", () => {
    const { parts } = partsOf(COSTS, { ...settings, otherBelow: 4 });
    expect(parts.map(({ label }) => label)).toEqual(["Salaries", "Travel", "Rent", "Phone"]);
  });

  it("have a share that says something, also when they are very small", () => {
    const { parts } = partsOf(
      [
        { label: "Much", value: 997 },
        { label: "Little", value: 3 },
      ],
      settings,
    );
    expect(parts.map(({ share }) => share)).toEqual(["100%", "0.3%"]);
  });

  it("are nothing when there is nothing, and never less than that", () => {
    expect(partsOf([], settings)).toEqual({ parts: [], total: 0 });
    const { parts, total } = partsOf(
      [
        { label: "A", value: 0 },
        { label: "B", value: -3 },
        { label: "C", value: Number.NaN },
        { label: "D", value: 2 },
      ],
      settings,
    );
    expect(total).toBe(2);
    expect(parts.map(({ value }) => value)).toEqual([0, 0, 0, 2]);
    expect(parts.map(({ share }) => share)).toEqual(["0%", "0%", "0%", "100%"]);
  });
});

describe("the slices of a donut", () => {
  it("start at the top, and go on in their order", () => {
    const [first, second] = slicePaths([1, 1], { inner: 50, corner: 0 });
    // From the top to the bottom, over the right.
    expect(first).toMatch(/^M0(?:\.0+)?,-100A/);
    expect(first).toContain(",100L");
    expect(second).toContain(",-100L");
  });

  it("have no path without a value", () => {
    expect(slicePaths([0, 3], { inner: 0, corner: 3 })[0]).toBe("");
  });

  it("have a hole, or none in a pie", () => {
    expect(slicePaths([1, 2], { inner: 0, corner: 0 })[0]).toMatch(/L0,0Z$/);
    expect(slicePaths([1, 2], { inner: 66, corner: 0 })[0]).toContain("A66,66");
  });
});
