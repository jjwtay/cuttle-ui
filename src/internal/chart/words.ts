/** What a chart says about a row, beside it and to a screen reader, and its other texts. */
import type { ChartDrawing } from "./drawing.js";
import type { Place } from "./places.js";
import { numberIn } from "./series.js";
import type { ShownSeries } from "./series.js";

/** The texts of a chart, for another language. */
export interface ChartLabels {
  /** What it is, for a screen reader. */
  readonly chart: string;
  /** What a screen reader says before the reader goes through it, with `{count}`. */
  readonly hint: string;
  /** The name of the legend. */
  readonly series: string;
  /** The button that shows it as a table. */
  readonly table: string;
  /** Before the sum of what is on each other. */
  readonly total: string;
  /** Without rows. */
  readonly empty: string;
  /** Under a table that does not have all rows, with `{count}` and `{total}`. */
  readonly more: string;
}

/** The texts in English. */
export const LABELS: ChartLabels = {
  chart: "chart",
  hint: "{count} rows. Use the arrow keys to go through them",
  series: "Series",
  table: "Show as a table",
  total: "Together",
  empty: "No data",
  more: "The first {count} of {total} rows",
};

/** Puts numbers in a text. */
export const fill = (
  text: string,
  numbers: Readonly<Record<string, number>>,
  language: string,
): string =>
  text.replaceAll(/\{(\w+)\}/g, (all, name: string) =>
    name in numbers ? new Intl.NumberFormat(language).format(numbers[name] ?? 0) : all,
  );

/** One line: a series and its value, or the sum. */
export interface ValueText {
  readonly label: string;
  readonly text: string;
  readonly series?: ShownSeries;
}
/** What a row is called, and its values. */
export interface RowText {
  readonly title: string;
  readonly values: readonly ValueText[];
}

/** What there is to say about a place. */
export const rowText = (
  { rows, series, textOf, write }: ChartDrawing,
  { row, series: only }: Place,
  { isStacked, total }: { readonly isStacked: boolean; readonly total: string },
): RowText => {
  const known = series
    .filter((_, at) => only === undefined || only === at)
    .map((one) => ({ one, value: numberIn(rows[row] ?? {}, one.key) }))
    .filter(({ value }) => !Number.isNaN(value));
  const values: ValueText[] = known.map(({ one, value }) => ({
    label: one.label,
    text: write(value),
    series: one,
  }));
  if (isStacked && known.length > 1)
    values.push({ label: total, text: write(known.reduce((sum, { value }) => sum + value, 0)) });
  return { title: textOf(row), values };
};

/** The same in one line. */
export const spoken = ({ title, values }: RowText): string =>
  `${title}: ${values.map(({ label, text }) => `${label} ${text}`).join(", ")}`;
