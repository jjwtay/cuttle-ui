/** Which groups of a ribbon get smaller, and how much. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { levelsFor } from "../src/internal/ribbon/fit.js";
import type { Level } from "../src/internal/ribbon/fit.js";
import type {
  CuttleRibbon,
  CuttleRibbonItem,
  RibbonLabels,
  RibbonLayout,
  RibbonLayoutDetail,
  RibbonTabDetail,
} from "../src/ribbon.js";

/** A group that is 100 wide, 60 without its small texts, and 40 as one button. */
const GROUP = { widths: [100, 60, 40], keep: false } as const;
const KEPT = { ...GROUP, keep: true } as const;

it("has types for what a page sets, and for what it hears", () => {
  expectTypeOf<RibbonLayout>().toEqualTypeOf<"full" | "line" | "tabs">();
  expectTypeOf<CuttleRibbon["layout"]>().toEqualTypeOf<RibbonLayout>();
  expectTypeOf<CuttleRibbon["labels"]>().toEqualTypeOf<Partial<RibbonLabels>>();
  expectTypeOf<RibbonTabDetail>().toEqualTypeOf<{ readonly value: string }>();
  expectTypeOf<RibbonLayoutDetail["layout"]>().toEqualTypeOf<RibbonLayout>();
  expectTypeOf<CuttleRibbonItem["active"]>().toEqualTypeOf<boolean>();
});

describe("the size of each group", () => {
  it("is as large as it can be", () => {
    expect(levelsFor([GROUP, GROUP], 200)).toEqual([0, 0]);
    expect(levelsFor([], 0)).toEqual([]);
    expectTypeOf(levelsFor([GROUP], 1)).toEqualTypeOf<readonly Level[]>();
  });
  it("gets smaller from the end, and no further than is needed", () => {
    expect(levelsFor([GROUP, GROUP, GROUP], 299)).toEqual([0, 0, 1]);
    expect(levelsFor([GROUP, GROUP, GROUP], 220)).toEqual([0, 1, 1]);
    expect(levelsFor([GROUP, GROUP, GROUP], 180)).toEqual([1, 1, 1]);
    expect(levelsFor([GROUP, GROUP, GROUP], 179)).toEqual([1, 1, 2]);
  });
  it("is one button for all of them when there is no room, and the rest scrolls", () => {
    expect(levelsFor([GROUP, GROUP], 10)).toEqual([2, 2]);
  });
  it("is the last to change for one that the page wants to keep", () => {
    expect(levelsFor([GROUP, KEPT], 160)).toEqual([1, 0]);
    expect(levelsFor([GROUP, KEPT], 140)).toEqual([2, 0]);
    expect(levelsFor([GROUP, KEPT], 100)).toEqual([2, 1]);
    expect(levelsFor([GROUP, KEPT], 80)).toEqual([2, 2]);
  });
  it("leaves a group alone when it would not become narrower", () => {
    const text = { widths: [100, 100, 40], keep: false } as const;
    const tiny = { widths: [30, 30, 50], keep: false } as const;
    expect(levelsFor([GROUP, text], 190)).toEqual([1, 0]);
    expect(levelsFor([text, tiny], 60)).toEqual([2, 0]);
  });
  it("does not get smaller for a part of a pixel", () => {
    expect(levelsFor([{ widths: [100.4, 60, 40], keep: false }], 100)).toEqual([0]);
  });
});
