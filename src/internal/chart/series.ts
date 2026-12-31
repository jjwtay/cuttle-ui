/** The series of a chart: what the app says about them, and what follows from the rows. */
import { titleOf } from "../data-grid/titles.js";

/** How a series is drawn. */
export type ChartShape = "line" | "area" | "bars" | "dots";

/** One series of a chart. */
export interface ChartSeries {
  /** The key of its values in the rows. */
  readonly key: string;
  /** Its name. Default: the key, made readable. */
  readonly label?: string;
  /** Default: that of the chart. */
  readonly shape?: ChartShape;
  /** Any color that CSS knows. Default: the colors of series, in their order. */
  readonly color?: string;
}

/** A series with everything that it needs. `at` gives it its color, and never changes. */
export interface ShownSeries {
  readonly key: string;
  readonly label: string;
  readonly shape: ChartShape;
  readonly color: string | undefined;
  readonly at: number;
}

/** How many rows to look at, to see what is in them. */
const SAMPLE = 20;

/** The number in a row, or `NaN` when there is none. */
export const numberIn = (row: object, key: string): number => {
  const value: unknown = Reflect.get(row, key);
  return typeof value === "number" && Number.isFinite(value) ? value : Number.NaN;
};

/** The keys of the rows that have numbers, in their order. */
const numericKeys = (rows: readonly object[]): readonly string[] => {
  const sample = rows.slice(0, SAMPLE);
  const keys = new Set(sample.flatMap((row) => Object.keys(row)));
  return [...keys].filter((key) => sample.some((row) => !Number.isNaN(numberIn(row, key))));
};

/** The key of what the rows are about: that of the app, or the first one in the rows. */
export const xKeyOf = (rows: readonly object[], x: string): string =>
  x || (Object.keys(rows[0] ?? {})[0] ?? "");

/** All series. Without any from the app, everything that is a number. */
export const seriesFrom = ({
  rows,
  x,
  series,
  shape,
}: {
  readonly rows: readonly object[];
  readonly x: string;
  readonly series: readonly ChartSeries[];
  readonly shape: ChartShape;
}): readonly ShownSeries[] => {
  const xKey = xKeyOf(rows, x);
  const given: readonly ChartSeries[] =
    series.length > 0
      ? series
      : numericKeys(rows)
          .filter((key) => key !== xKey)
          .map((key) => ({ key }));
  return given.map((one, at) => ({
    key: one.key,
    label: one.label ?? titleOf(one.key, true),
    shape: one.shape ?? shape,
    color: one.color,
    at,
  }));
};
