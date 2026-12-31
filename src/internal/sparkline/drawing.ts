/** Calculates the drawing of a sparkline, in a square of 100 by 100 that is stretched later. */
import { rangeOf } from "../chart/numbers.js";
import { roundLine } from "../chart/round-line.js";
import type { Point } from "../chart/round-line.js";

/** What a sparkline looks like. */
export type SparklineShape = "line" | "area" | "bars";

/** The paths, and where the last value is. */
export interface SparklineDrawing {
  readonly line: string;
  readonly area: string;
  /** All bars except for the last one, which stands out. */
  readonly bars: string;
  readonly lastBar: string;
  readonly last: Point;
}

/** Room above and below, so that a line is not cut off. */
const EDGE = 6;
/** How much of its place a bar leaves open at each side. */
const GAP = 0.15;

/** The points without a gap between them, for a line each. */
const runsOf = (points: readonly (Point | undefined)[]): readonly (readonly Point[])[] => {
  const runs: Point[][] = [[]];
  for (const point of points)
    if (point) runs.at(-1)?.push(point);
    else runs.push([]);
  return runs.filter((run) => run.length > 0);
};

/** What is between a run of the line and the bottom. */
const areaUnder = (run: readonly Point[]): string => `${roundLine(run)}V100H${run[0]?.[0] ?? 0}Z`;

/** The drawing of these values, or `undefined` when there are none. */
export const drawingOf = (
  values: readonly (number | undefined)[],
  shape: SparklineShape,
): SparklineDrawing | undefined => {
  const known = values.filter((value) => value !== undefined);
  if (known.length === 0) return undefined;
  const isBars = shape === "bars";
  const all = isBars ? [0, ...known] : known;
  const [low, high] = rangeOf(all);
  const edge = isBars ? 0 : EDGE;
  const y = (value: number): number =>
    high === low
      ? isBars
        ? 100
        : 50
      : 100 - edge - ((100 - 2 * edge) * (value - low)) / (high - low);
  const width = 100 / values.length;
  const bars = values.flatMap((value, at) =>
    value === undefined
      ? []
      : [`M${(at + GAP) * width} ${y(0)}V${y(value)}h${width * (1 - 2 * GAP)}V${y(0)}Z`],
  );
  const points = values.map((value, at): Point | undefined =>
    value === undefined
      ? undefined
      : [values.length === 1 ? 100 : (100 * at) / (values.length - 1), y(value)],
  );
  const runs = runsOf(points);
  return {
    line: runs.map(roundLine).join(""),
    area: runs.map(areaUnder).join(""),
    bars: bars.slice(0, -1).join(""),
    lastBar: bars.at(-1) ?? "",
    last: points.findLast((point) => point !== undefined) ?? [100, 50],
  };
};
