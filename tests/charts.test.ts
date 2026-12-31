/** The calculations that the charts share, without a browser. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { rangeOf, valuesFrom, writerOf } from "../src/internal/chart/numbers.js";
import { roundLine } from "../src/internal/chart/round-line.js";
import type { ChartFormat, ChartValues, CuttleSparkline } from "../src/sparkline.js";

describe("the values of a chart", () => {
  it("come from a list, or from a text as in an attribute", () => {
    expect(valuesFrom([3, 5.5, -8])).toEqual([3, 5.5, -8]);
    expect(valuesFrom(" 3 5.5,-8, 1e3 ")).toEqual([3, 5.5, -8, 1000]);
    expect(valuesFrom("")).toEqual([]);
    expect(valuesFrom(undefined)).toEqual([]);
    expect(valuesFrom(null)).toEqual([]);
  });

  it("can have gaps", () => {
    expect(valuesFrom([1, null, Number.NaN, Infinity, 2])).toEqual([
      1,
      undefined,
      undefined,
      undefined,
      2,
    ]);
    expect(valuesFrom("1 - 2")).toEqual([1, undefined, 2]);
  });

  it("have a lowest and a highest one, also when there are very many", () => {
    expect(rangeOf([3, Number.NaN, -2, 8])).toEqual([-2, 8]);
    expect(rangeOf([])).toEqual([Number.NaN, Number.NaN]);
    expect(rangeOf(Float64Array.from({ length: 500_000 }, (_, at) => at))).toEqual([0, 499_999]);
  });

  it("are written in a language, and as the app wants", () => {
    expect(writerOf(undefined, "en")(12345.678)).toBe("12,345.678");
    expect(writerOf(undefined, "de")(12345.678)).toBe("12.345,678");
    const euro: ChartFormat = { style: "currency", currency: "EUR", maximumFractionDigits: 0 };
    expect(writerOf(euro, "en")(1200)).toBe("€1,200");
    expect(writerOf((value) => `${value} km`, "en")(12)).toBe("12 km");
  });
});

/** The ends and the handles of the curves in a path. */
const curvesOf = (path: string): number[][] =>
  [...path.matchAll(/C([^CM]+)/g)].map(([, numbers = ""]) => numbers.split(" ").map(Number));

describe("a round line", () => {
  it("goes through every point", () => {
    const line = roundLine([
      [0, 10],
      [10, 30],
      [20, 20],
    ]);
    expect(line).toMatch(/^M0 10C/);
    expect(curvesOf(line).map((curve) => curve.slice(-2))).toEqual([
      [10, 30],
      [20, 20],
    ]);
  });

  it("never goes higher or lower than its points", () => {
    const heights = [5, 90, 88, 3, 3, 60, 61, 62, 0, 100];
    const curves = curvesOf(roundLine(heights.map((y, at) => [at * 10, y])));
    expect(curves).toHaveLength(9);
    for (const [at, [, one = -1, , other = -1]] of curves.entries()) {
      const [from = 0, to = 0] = heights.slice(at, at + 2);
      for (const handle of [one, other]) {
        expect(handle).toBeGreaterThanOrEqual(Math.min(from, to) - 1e-9);
        expect(handle).toBeLessThanOrEqual(Math.max(from, to) + 1e-9);
      }
    }
  });

  it("is straight between two points, a dot for one, and nothing without any", () => {
    expect(
      roundLine([
        [0, 0],
        [30, 30],
      ]),
    ).toBe("M0 0C10 10 20 20 30 30");
    expect(roundLine([[4, 5]])).toBe("M4 5h0");
    expect(roundLine([])).toBe("");
  });
});

it("has types for the values and the format", () => {
  expectTypeOf<CuttleSparkline["values"]>().toEqualTypeOf<ChartValues>();
  expectTypeOf<ChartValues>().toEqualTypeOf<string | readonly (number | null)[]>();
  expectTypeOf<CuttleSparkline["shape"]>().toEqualTypeOf<"line" | "area" | "bars">();
});
