/** Where a value is in a chart, and which values its axis shows. Knows nothing of the page. */
import { nice, ticks } from "../d3-array.js";
import { rangeOf } from "./numbers.js";
import { numberIn } from "./series.js";
import type { ShownSeries } from "./series.js";

/** From one number to another. */
export type Scale = (value: number) => number;

type Range = readonly [number, number];

/** From a value to pixels. */
export const scaleOf = ([low, high]: Range, [from, to]: Range): Scale => {
  const range = high - low || 1;
  return (value) => from + ((value - low) / range) * (to - from);
};

/** Where the values of a series start and end, for each row. `NaN` is a gap. */
export interface Span {
  readonly from: Float64Array;
  readonly to: Float64Array;
}

/**
 * The spans of all series. Stacked bars start on each other, and so do areas. What is below zero
 * goes down from there on its own. Lines and dots are never stacked.
 */
export const spansOf = (
  rows: readonly object[],
  series: readonly ShownSeries[],
  isStacked: boolean,
): readonly Span[] => {
  /** How far the stacks of a shape are, above and below zero. */
  const stacks = new Map<string, Float64Array>();
  const stackOf = (name: string): Float64Array => {
    const stack = stacks.get(name) ?? new Float64Array(rows.length);
    stacks.set(name, stack);
    return stack;
  };
  return series.map(({ key, shape }) => {
    const to = Float64Array.from(rows, (row) => numberIn(row, key));
    const from = new Float64Array(rows.length);
    if (!isStacked || shape === "line" || shape === "dots") return { from, to };
    const [above, below] = [stackOf(`${shape} above`), stackOf(`${shape} below`)];
    for (const [row, value] of to.entries()) {
      if (Number.isNaN(value)) continue;
      const stack = value < 0 ? below : above;
      from[row] = stack[row] ?? 0;
      to[row] = (stack[row] ?? 0) + value;
      stack[row] = to[row] ?? 0;
    }
    return { from, to };
  });
};

/** The range of an axis, and the values that it shows. */
export interface Axis {
  readonly range: Range;
  readonly ticks: readonly number[];
}

/**
 * The axis for these values. Bars and areas start at zero, because their length is the value. Lines
 * and dots do not have to.
 */
export const valueAxis = (
  values: Iterable<number>,
  { fromZero, count }: { readonly fromZero: boolean; readonly count: number },
): Axis => {
  const [low, high] = rangeOf(values);
  if (Number.isNaN(low)) return { range: [0, 1], ticks: [0, 1] };
  const most = Math.max(1, count);
  const range = nice(fromZero ? Math.min(0, low) : low, fromZero ? Math.max(0, high) : high, most);
  return { range, ticks: ticks(...range, most) };
};
