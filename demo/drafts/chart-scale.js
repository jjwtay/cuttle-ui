/** Where a value is in a chart, and which values the axes show. Knows nothing of the page. */
import { extent, nice, ticks } from "d3-array";
import { stack, stackOffsetDiverging } from "d3-shape";

/** From a value to pixels. */
export const scale = ([low, high], [from, to]) => {
  const range = high - low || 1;
  return (value) => from + ((value - low) / range) * (to - from);
};

/** The values of each series, as `[from, to]` for each row. Stacked ones start on each other. */
export const spans = (rows, series, isStacked) => {
  if (!isStacked) {
    return new Map(
      series.map(({ key }) => [
        key,
        rows.map((row) => (row[key] == null ? undefined : [0, row[key]])),
      ]),
    );
  }
  const layers = stack()
    .keys(series.map(({ key }) => key))
    .value((row, key) => row[key] ?? 0)
    .offset(stackOffsetDiverging)(rows);
  return new Map(layers.map((layer) => [layer.key, layer.map(([from, to]) => [from, to])]));
};

/**
 * The range of the values and what the axis shows of it. Bars and areas start at zero, because
 * their length is the value. Lines and dots do not have to.
 */
export const valueAxis = (values, { fromZero, count }) => {
  const [low = 0, high = 1] = extent(values);
  const range = nice(fromZero ? Math.min(0, low) : low, fromZero ? Math.max(0, high) : high, count);
  return { range, ticks: ticks(...range, count) };
};
