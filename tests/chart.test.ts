/** The calculations of the chart, without a browser. */
import { describe, expect, it } from "vitest";

import { drawingOf } from "../src/internal/chart/drawing.js";
import type { ChartSettings } from "../src/internal/chart/drawing.js";
import { placeAfter, placeNear } from "../src/internal/chart/places.js";
import { scaleOf, spansOf, valueAxis } from "../src/internal/chart/scale.js";
import { seriesFrom } from "../src/internal/chart/series.js";
import { thinned } from "../src/internal/chart/thin.js";

const SALES = [
  { month: "Jan", web: 20, shop: 30, note: "a" },
  { month: "Feb", web: 25, shop: 10, note: "b" },
  { month: "Mar", web: 40, shop: 20, note: "c" },
  { month: "Apr", web: 35, shop: -10, note: "d" },
];

describe("the series of a chart", () => {
  it("are all numbers in the rows, when the app does not name them", () => {
    expect(seriesFrom({ rows: SALES, x: "month", series: [], shape: "line" })).toEqual([
      { key: "web", label: "Web", shape: "line", at: 0 },
      { key: "shop", label: "Shop", shape: "line", at: 1 },
    ]);
  });

  it("have the label, the shape and the color that the app gives them", () => {
    const series = [{ key: "shop", label: "Shops", shape: "bars", color: "red" }, { key: "web" }];
    expect(seriesFrom({ rows: SALES, x: "month", series, shape: "area" } as never)).toEqual([
      { key: "shop", label: "Shops", shape: "bars", color: "red", at: 0 },
      { key: "web", label: "Web", shape: "area", at: 1 },
    ]);
  });
});

describe("a scale", () => {
  it("goes from a value to a place", () => {
    const up = scaleOf([0, 50], [100, 0]);
    expect([up(0), up(25), up(50)]).toEqual([100, 50, 0]);
    expect(scaleOf([5, 5], [0, 10])(5)).toBe(0);
  });

  it("has round values, and starts at zero only when it has to", () => {
    expect(valueAxis([12, 47], { fromZero: true, count: 5 })).toEqual({
      range: [0, 50],
      ticks: [0, 10, 20, 30, 40, 50],
    });
    expect(valueAxis([1012, 1047], { fromZero: false, count: 5 }).range).toEqual([1010, 1050]);
    expect(valueAxis([-8, -3], { fromZero: true, count: 4 }).range).toEqual([-8, 0]);
    expect(valueAxis([], { fromZero: true, count: 5 }).range).toEqual([0, 1]);
  });
});

describe("series on each other", () => {
  const series = seriesFrom({ rows: SALES, x: "month", series: [], shape: "bars" });

  it("start where the last one ends, and below zero on their own", () => {
    const [web, shop] = spansOf(SALES, series, true);
    expect([...(web?.to ?? [])]).toEqual([20, 25, 40, 35]);
    expect([...(shop?.from ?? [])]).toEqual([20, 25, 40, 0]);
    expect([...(shop?.to ?? [])]).toEqual([50, 35, 60, -10]);
  });

  it("each start at zero when they are beside each other", () => {
    const [, shop] = spansOf(SALES, series, false);
    expect([...(shop?.from ?? [])]).toEqual([0, 0, 0, 0]);
  });

  it("leave out what has no value, and never lines", () => {
    const rows = [
      { month: "Jan", web: null, shop: 3 },
      { month: "Feb", web: 2, shop: 3 },
    ];
    const [web, shop] = spansOf(rows, series, true);
    expect(web?.to[0]).toBeNaN();
    expect([...(shop?.from ?? [])]).toEqual([0, 2]);
    const lines = seriesFrom({ rows, x: "month", series: [], shape: "line" });
    expect([...(spansOf(rows, lines, true)[1]?.from ?? [])]).toEqual([0, 0]);
  });
});

describe("a line with more points than the screen has", () => {
  it("keeps the highest and the lowest one in each pixel, and both ends", () => {
    const count = 100_000;
    const values = Float64Array.from({ length: count }, (_, at) => Math.sin(at / 500));
    values[41_234] = 9;
    values[70_001] = -9;
    const kept = thinned(values, (at) => (at / count) * 300);
    expect(kept.length).toBeLessThan(300 * 4 + 5);
    expect(kept).toContain(41_234);
    expect(kept).toContain(70_001);
    expect([kept[0], kept.at(-1)]).toEqual([0, count - 1]);
    expect(kept.toSorted((a, b) => a - b)).toEqual(kept);
  });

  it("keeps everything when there is room for it", () => {
    expect(thinned(Float64Array.of(1, 5, 2), (at) => at * 100)).toEqual([0, 1, 2]);
  });

  it("keeps a gap", () => {
    const values = Float64Array.from({ length: 10_000 }, (_, at) =>
      at > 4000 && at < 6000 ? Number.NaN : 1,
    );
    const kept = thinned(values, (at) => at / 100);
    expect(kept.some((at) => Number.isNaN(values[at]))).toBe(true);
  });
});

/** Each letter is 6 pixels wide. */
const draw = (more: Partial<ChartSettings>): ReturnType<typeof drawingOf> =>
  drawingOf({
    rows: SALES,
    x: "month",
    xType: undefined,
    series: [],
    shape: "line",
    hidden: [],
    stacked: false,
    horizontal: false,
    smooth: false,
    names: "legend",
    targets: [],
    format: undefined,
    xFormat: undefined,
    language: "en",
    timeZone: "UTC",
    isRtl: false,
    barRadius: 4,
    valuesAtEnd: false,
    size: { width: 440, height: 228 },
    measure: (text) => text.length * 6,
    ...more,
  });

describe("the drawing of a chart", () => {
  it("leaves room for its values at one side, and for its groups below", () => {
    const { plot, values, groups } = draw({});
    // The widest one is -20, and there are 10 pixels beside it.
    expect(values.map(({ text }) => text)).toContain("-20");
    expect(plot).toEqual({ left: 28, top: 0, width: 412, height: 200 });
    expect(groups.map(({ text }) => text)).toEqual(["Jan", "Feb", "Mar", "Apr"]);
    expect(groups[0]?.at).toBeCloseTo(412 / 8);
    expect(draw({ valuesAtEnd: true }).plot.left).toBe(0);
  });

  it("leaves out names of groups that would touch, at equal distances", () => {
    const rows = Array.from({ length: 30 }, (_, at) => ({ day: `Day ${at + 1}`, a: at }));
    const texts = draw({ rows, x: "day" }).groups.map(({ text }) => text);
    expect(texts.length).toBeLessThan(10);
    expect(texts.slice(0, 2)).toEqual(["Day 1", "Day 5"]);
  });

  it("has a path for each series, and one for a pattern over what is filled", () => {
    const { marks } = draw({ series: [{ key: "web" }, { key: "shop", shape: "bars" }] });
    // Bars are behind lines, and a line over bars has an edge.
    expect(marks.map(({ kind, at }) => `${kind} ${at}`)).toEqual(["bar 1", "edge 0", "line 0"]);
    expect(marks.every(({ path }) => path.startsWith("M"))).toBe(true);
  });

  it("does not move the others when one is hidden, except for the values", () => {
    const { marks, series } = draw({ hidden: ["web"] });
    expect(marks.map(({ at }) => at)).toEqual([1]);
    expect(series.map(({ key }) => key)).toEqual(["shop"]);
  });

  it("has bars that start at zero, beside each other or on each other", () => {
    const beside = draw({ shape: "bars" });
    const zero = beside.values.find(({ value }) => value === 0)?.at;
    for (const { path } of beside.marks) expect(path).toContain(` ${zero}`);
    const top = (one: ReturnType<typeof draw>): number =>
      Math.max(...one.values.map(({ value }) => value));
    expect(top(beside)).toBe(40);
    expect(top(draw({ shape: "bars", stacked: true }))).toBe(60);
  });

  it("can have bars that lie down, but only when everything is a bar", () => {
    const { groups, values, plot, isHorizontal } = draw({ shape: "bars", horizontal: true });
    expect(isHorizontal).toBe(true);
    // The names of the groups are at the side now.
    expect(plot.left).toBe("Jan".length * 6 + 10);
    expect(groups[0]?.at).toBeCloseTo(plot.height / 8);
    expect(values.at(-1)?.at).toBeCloseTo(plot.width);
    // Its text stays inside.
    expect(values.at(-1)?.textAt).toBeCloseTo(plot.width - 6);
    expect(draw({ horizontal: true }).isHorizontal).toBe(false);
  });

  it("has the numbers of the rows along it, when they are numbers", () => {
    const rows = [
      { size: 80, price: 3 },
      { size: 40, price: 1 },
      { size: 60, price: 2 },
    ];
    const { groups, places, rows: sorted } = draw({ rows, x: "size", shape: "dots" });
    expect(groups.map(({ text }) => text)).toContain("50");
    expect(sorted.map((row) => Reflect.get(row, "size"))).toEqual([40, 60, 80]);
    expect(places.every((place, at) => at === 0 || place > (places[at - 1] ?? 0))).toBe(true);
    // Bars are always beside each other, also when their names are numbers.
    expect(draw({ rows, x: "size", shape: "bars" }).groups.map(({ text }) => text)).toEqual([
      "80",
      "40",
      "60",
    ]);
  });

  it("has round times along it", () => {
    const start = Date.UTC(2026, 11, 29);
    const rows = Array.from({ length: 25 }, (_, at) => ({ time: start + at * 3_600_000, a: at }));
    const { groups, textOf } = draw({ rows, x: "time", xType: "time" });
    expect(groups.map(({ text }) => text)).toContain("12:00 PM");
    expect(textOf(3)).toBe("Dec 29, 2026, 3:00 AM");
    const days = rows.map(({ a }) => ({ time: start + a * 24 * 3_600_000, a }));
    expect(draw({ rows: days, x: "time", xType: "time" }).textOf(3)).toBe("Jan 1, 2027");
  });

  it("goes from right to left where a text does", () => {
    const { groups, plot } = draw({ isRtl: true });
    expect(groups[0]?.at).toBeCloseTo(plot.width - plot.width / 8);
    // And its values are at the right.
    expect(plot.left).toBe(0);
  });

  it("says when a time axis starts and ends", () => {
    const start = Date.UTC(2026, 11, 29);
    const rows = [0, 6, 12, 18, 24].map((hour) => ({ time: start + hour * 3_600_000, a: hour }));
    const { groups, plot } = draw({ rows, x: "time", xType: "time" });
    expect(groups.map(({ text }) => text)).toEqual([
      "Dec 29",
      "06:00 AM",
      "12:00 PM",
      "06:00 PM",
      "Dec 30",
    ]);
    // Both texts at the ends stay inside.
    expect(groups[0]?.at).toBe(18);
    expect(groups.at(-1)?.at).toBe(plot.width - 18);
  });

  it("has the values at the start when the names are at the end", () => {
    const { plot, side } = draw({ names: "lines", valuesAtEnd: true });
    expect(plot.left).toBeGreaterThan(0);
    expect(side.anchor).toBe("end");
    expect(draw({ valuesAtEnd: true }).plot.left).toBe(0);
  });

  it("makes room for a target, and for names at the lines", () => {
    const { targets, values } = draw({ targets: [{ value: 90, label: "Goal" }] });
    expect(Math.max(...values.map(({ value }) => value))).toBeGreaterThanOrEqual(90);
    expect(targets[0]).toMatchObject({ text: "Goal 90" });
    const { names, plot } = draw({ names: "lines" });
    expect(names.map(({ label }) => label).toSorted()).toEqual(["Shop", "Web"]);
    expect(plot.width).toBeLessThan(412);
    const [first, second] = names.map(({ y }) => y).toSorted((a, b) => a - b);
    expect((second ?? 0) - (first ?? 0)).toBeGreaterThanOrEqual(18);
  });

  it("has nothing without rows", () => {
    expect(draw({ rows: [] }).marks).toEqual([]);
  });
});

describe("what the reader looks at", () => {
  it("is the nearest group, or the nearest dot", () => {
    const lines = draw({});
    expect(placeNear(lines, 0, 0)).toEqual({ row: 0 });
    expect(placeNear(lines, lines.plot.width * 0.6, 0)).toEqual({ row: 2 });
    const dots = draw({ shape: "dots" });
    const [x = 0, y = 0] = [dots.places[2], dots.heightOf(1, 2)];
    expect(placeNear(dots, x + 3, y - 3)).toEqual({ row: 2, series: 1 });
    expect(placeNear(draw({ rows: [{ month: "a", b: 1 }], shape: "dots" }), 0, 0)).toBeUndefined();
  });

  it("is a series too, on a bar or near a line", () => {
    const bars = draw({ shape: "bars" });
    const x = bars.places[0] ?? 0;
    const bottom = (bars.values.find(({ value }) => value === 0)?.at ?? 0) - 1;
    expect(bars.seriesAt({ row: 0, x: x - 5, y: bottom })).toBe(0);
    expect(bars.seriesAt({ row: 0, x: x + 5, y: bottom })).toBe(1);
    expect(bars.seriesAt({ row: 0, x, y: 0 })).toBeUndefined();
    const lines = draw({});
    expect(lines.seriesAt({ row: 1, x: 0, y: lines.heightOf(1, 1) + 4 })).toBe(1);
  });

  it("goes on with the keys", () => {
    const lines = draw({});
    expect(placeAfter(lines, undefined, "ArrowRight")).toEqual({ row: 0 });
    expect(placeAfter(lines, undefined, "ArrowLeft")).toEqual({ row: 3 });
    expect(placeAfter(lines, { row: 1 }, "ArrowRight")).toEqual({ row: 2 });
    expect(placeAfter(lines, { row: 3 }, "ArrowRight")).toEqual({ row: 3 });
    expect(placeAfter(lines, { row: 3 }, "Home")).toEqual({ row: 0 });
    expect(placeAfter(lines, { row: 0 }, "End")).toEqual({ row: 3 });
    expect(placeAfter(lines, { row: 0 }, "x")).toBeUndefined();
    // From right to left, the arrow goes where it points.
    expect(placeAfter(draw({ isRtl: true }), { row: 1 }, "ArrowRight")).toEqual({ row: 0 });
    const dots = draw({ shape: "dots" });
    expect(placeAfter(dots, { row: 1, series: 1 }, "ArrowRight")).toEqual({ row: 2, series: 0 });
  });
});
