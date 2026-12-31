/** Everything that a chart draws, as numbers and paths. Has no DOM, so it can be tested by itself. */
import { areaPath, dotPath, linePath } from "../d3-shape.js";
import { barsPath, isOnBar } from "./bars.js";
import { namesOf } from "./line-names.js";
import type { LineName } from "./line-names.js";
import { rangeOf, writerOf } from "./numbers.js";
import type { ChartFormat } from "./numbers.js";
import { scaleOf, spansOf, valueAxis } from "./scale.js";
import type { Scale, Span } from "./scale.js";
import { seriesFrom, xKeyOf } from "./series.js";
import type { ChartSeries, ChartShape, ShownSeries } from "./series.js";
import { thinned } from "./thin.js";
import { placeRows, xRowsOf } from "./x-axis.js";
import type { AxisText, ChartXFormat, ChartXType, XRows, XSettings } from "./x-axis.js";

/** A line across the chart, such as a goal. */
export interface ChartTarget {
  readonly value: number;
  readonly label?: string;
}

/** What the app and the theme say, and how much room there is. */
export interface ChartSettings {
  readonly rows: readonly object[];
  readonly x: string;
  readonly xType: ChartXType | undefined;
  readonly series: readonly ChartSeries[];
  readonly shape: ChartShape;
  /** The keys of the series that do not show. */
  readonly hidden: readonly string[];
  readonly stacked: boolean;
  readonly horizontal: boolean;
  readonly smooth: boolean;
  readonly names: "legend" | "lines";
  readonly targets: readonly ChartTarget[];
  readonly format: ChartFormat | undefined;
  readonly xFormat: ChartXFormat | undefined;
  readonly language: string;
  readonly timeZone: string;
  readonly isRtl: boolean;
  /** The corners of bars, and whether the values are at the end instead of at the start. */
  readonly barRadius: number;
  readonly valuesAtEnd: boolean;
  /** For the plot with its axes. */
  readonly size: { readonly width: number; readonly height: number };
  /** How wide a text at an axis is. */
  readonly measure: (text: string) => number;
  /** How wide a name at a line is. Default: as a text at an axis. */
  readonly measureName?: (text: string) => number;
}

/** One thing to draw for a series. */
export interface ChartMark {
  /** `edge` is under a line that goes over bars. */
  readonly kind: "line" | "area" | "bar" | "dot" | "edge";
  readonly at: number;
  readonly color: string | undefined;
  readonly path: string;
  /** Where a dot is. */
  readonly transform?: string;
}

/** A line of the grid, and the text at it, which stays inside the plot. */
export interface ValueLine extends AxisText {
  readonly value: number;
  readonly textAt: number;
}

/** The chart. All places are in pixels, from the corner of the plot. */
export interface ChartDrawing extends ChartContent {
  readonly plot: {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
  };
  readonly isHorizontal: boolean;
  /** Whether everything starts at the right. */
  readonly isRtl: boolean;
  readonly values: readonly ValueLine[];
  readonly groups: readonly AxisText[];
  /** Beside which edge of the plot the texts at its side are. */
  readonly side: { readonly at: number; readonly anchor: "start" | "end" };
  readonly zero: number;
  readonly marks: readonly ChartMark[];
  readonly targets: readonly AxisText[];
  readonly names: readonly LineName[];
  /** Where each row is, and how much room it has when it is a group. */
  readonly places: Float64Array;
  readonly step: number;
  readonly placeOf: Scale;
  /** Where the value of a series is, by its number among those that show. */
  readonly heightOf: (series: number, row: number) => number;
  /** The number of the series that is at a place in a row, if there is one. */
  readonly seriesAt: (place: { row: number; x: number; y: number }) => number | undefined;
}

/** The room for the texts below the plot, between a text and the plot, and around a text. */
const BELOW = 28;
const BESIDE = 10;
const AROUND = 8;
const LINE = 18;
const DOT = 70;

/** The lowest and the highest of everything that has to fit. */
const endsOf = (
  spans: readonly Span[],
  isStacked: boolean,
  targets: readonly ChartTarget[],
): readonly number[] =>
  rangeOf([
    ...spans.flatMap(({ from, to }) => [...rangeOf(to), ...(isStacked ? rangeOf(from) : [])]),
    ...targets.map(({ value }) => value),
  ]);

/** How a series is drawn. */
const marksOf = (
  one: ShownSeries,
  {
    span,
    places,
    up,
    isSmooth,
    hasBars,
    bars,
  }: {
    readonly span: Span;
    readonly places: Float64Array;
    readonly up: Scale;
    readonly isSmooth: boolean;
    readonly hasBars: boolean;
    readonly bars: () => string;
  },
): readonly ChartMark[] => {
  const { at, color, shape } = one;
  const x = (row: number): number => places[row] ?? 0;
  const from = (row: number): number => up(span.from[row] ?? 0);
  const to = (row: number): number => up(span.to[row] ?? Number.NaN);
  if (shape === "bars") return [{ kind: "bar", at, color, path: bars() }];
  if (shape === "dots") {
    const path = dotPath(at, DOT);
    return Array.from(span.to, (value, row): ChartMark | undefined =>
      Number.isNaN(value)
        ? undefined
        : { kind: "dot", at, color, path, transform: `translate(${x(row)} ${to(row)})` },
    ).filter((mark) => mark !== undefined);
  }
  const rows = thinned(span.to, x);
  const line = linePath(rows, { x, y: to, isSmooth });
  return [
    ...(shape === "area"
      ? [{ kind: "area", at, color, path: areaPath(rows, { x, from, to, isSmooth }) } as const]
      : []),
    ...(hasBars ? [{ kind: "edge", at, color, path: line } as const] : []),
    { kind: "line", at, color, path: line },
  ];
};

/** Keeps a text at an end of the axis inside. */
const inside = (
  { at, text }: AxisText,
  length: number,
  measure: (text: string) => number,
): AxisText => {
  const half = Math.min(measure(text), length) / 2;
  return { at: Math.min(Math.max(at, half), length - half), text };
};

/** What a chart has, without where it is. Enough for its table. */
export interface ChartContent {
  /** The rows in their order. */
  readonly rows: readonly object[];
  /** All series, and those that show. */
  readonly allSeries: readonly ShownSeries[];
  readonly series: readonly ShownSeries[];
  readonly textOf: (row: number) => string;
  readonly write: (value: number) => string;
}

/** What the content follows from. */
export type ContentSettings = Pick<
  ChartSettings,
  | "rows"
  | "x"
  | "xType"
  | "series"
  | "shape"
  | "hidden"
  | "format"
  | "xFormat"
  | "language"
  | "timeZone"
>;

/** The content, and what is needed to place it. */
const readContent = (
  settings: ContentSettings,
): ChartContent & { readonly x: XRows; readonly xSettings: XSettings } => {
  const { rows, language, timeZone, xType: type, xFormat: format } = settings;
  const allSeries = seriesFrom(settings);
  const hasBars = allSeries.some(({ shape }) => shape === "bars");
  const key = xKeyOf(rows, settings.x);
  const xSettings = { rows, key, type, format, language, timeZone, hasBars };
  const x = xRowsOf(xSettings);
  return {
    rows: x.rows,
    allSeries,
    series: allSeries.filter((one) => !settings.hidden.includes(one.key)),
    textOf: x.textOf,
    write: writerOf(settings.format, language),
    x,
    xSettings,
  };
};

/** The content of a chart. */
export const contentOf = (settings: ContentSettings): ChartContent => readContent(settings);

/** The drawing of a chart. */
export const drawingOf = (settings: ChartSettings): ChartDrawing => {
  const { isRtl, measure, size, stacked: isStacked } = settings;
  const { allSeries, series, write, x, xSettings } = readContent(settings);
  const { hasBars } = xSettings;
  const isHorizontal = settings.horizontal && allSeries.every(({ shape }) => shape === "bars");
  const spans = spansOf(x.rows, series, isStacked);

  const hasNames =
    settings.names === "lines" &&
    x.rows.length > 0 &&
    allSeries.every(({ shape }) => shape === "line");
  const { measureName = measure } = settings;
  const namesRoom = hasNames ? 38 + Math.max(...series.map(({ label }) => measureName(label))) : 0;
  const height = Math.max(0, size.height - BELOW);
  const ends = endsOf(spans, isStacked, settings.targets);
  const axisWith = (count: number): ReturnType<typeof valueAxis> =>
    valueAxis(ends, {
      fromZero: series.some(({ shape }) => shape === "bars" || shape === "area"),
      count,
    });
  // The names of groups at the side do not depend on the width, and neither do the values there.
  const sideTexts = isHorizontal
    ? x.rows.map((_, row) => x.labelOf(row))
    : axisWith(height / 60).ticks.map(write);
  const widest = sideTexts.reduce((most, text) => Math.max(most, measure(text)), 0);
  const gutter = Math.ceil(widest) + BESIDE;
  const width = Math.max(0, size.width - gutter - namesRoom);
  // Everything starts at the right where a text does. The names of groups are always at the start,
  // and those of the lines take the place at the end.
  const isAtLeft = isRtl === (settings.valuesAtEnd && !isHorizontal && !hasNames);
  const before = isRtl ? namesRoom : 0;
  const plot = { left: (isAtLeft ? gutter : 0) + before, top: 0, width, height };
  const side = isAtLeft
    ? ({ at: -before - AROUND, anchor: "end" } as const)
    : ({ at: width + namesRoom - before + AROUND, anchor: "start" } as const);

  const across = isRtl ? ([width, 0] as const) : ([0, width] as const);
  const axis = axisWith(isHorizontal ? width / 90 : height / 60);
  const up = scaleOf(axis.range, isHorizontal ? across : [height, 0]);
  const { places, step, texts, placeOf } = placeRows(x, {
    range: isHorizontal ? [0, height] : across,
    measure: isHorizontal ? () => LINE : (text) => measure(text) + AROUND,
    settings: xSettings,
  });
  const values = axis.ticks.map((value) => {
    const line = { at: up(value), text: write(value) };
    return { ...line, value, textAt: isHorizontal ? inside(line, width, measure).at : line.at };
  });
  const barOptions = {
    series,
    spans,
    places,
    step,
    up,
    isStacked,
    isHorizontal,
    radius: settings.barRadius,
  };
  // Bars are behind lines, whatever the order of the series is.
  const inOrder = series.toSorted(
    (one, other) => Number(one.shape === "line") - Number(other.shape === "line"),
  );
  const heightOf = (one: number, row: number): number => up(spans[one]?.to[row] ?? Number.NaN);
  return {
    plot,
    isHorizontal,
    isRtl,
    rows: x.rows,
    series,
    allSeries,
    values,
    groups: isHorizontal ? texts : texts.map((text) => inside(text, width, measure)),
    side,
    zero: up(Math.min(Math.max(0, axis.range[0]), axis.range[1])),
    marks:
      x.rows.length === 0
        ? []
        : inOrder.flatMap((one) =>
            marksOf(one, {
              span: spans[series.indexOf(one)] as Span,
              places,
              up,
              isSmooth: settings.smooth,
              hasBars,
              bars: () => barsPath(one, barOptions),
            }),
          ),
    targets: settings.targets.map(({ value, label }) => ({
      at: up(value),
      text: [label, write(value)].filter(Boolean).join(" "),
    })),
    names: hasNames
      ? namesOf(series, {
          x: isRtl ? 0 : width,
          height,
          isRtl,
          heightAt: (one) => {
            const row = spans[one]?.to.findLastIndex((value) => !Number.isNaN(value)) ?? -1;
            return row < 0 ? undefined : heightOf(one, row);
          },
        })
      : [],
    places,
    step,
    placeOf,
    heightOf,
    seriesAt: (place) => {
      const bar = series.findIndex(
        (one) => one.shape === "bars" && isOnBar(one, barOptions, place),
      );
      if (bar >= 0) return bar;
      const far = series.map(({ shape }, one) =>
        shape === "bars" ? Number.NaN : Math.abs(heightOf(one, place.row) - place.y),
      );
      const least = rangeOf(far)[0];
      return least <= LINE ? far.indexOf(least) : undefined;
    },
    textOf: x.textOf,
    write,
  };
};
