/** The paths of bars. */
import type { ShownSeries } from "./series.js";
import type { Scale, Span } from "./scale.js";

/** One bar: from `from` to `to` along the values, and round at `to`. */
interface Bar {
  /** Where it starts along the groups, and how thick it is. */
  readonly at: number;
  readonly size: number;
  readonly from: number;
  readonly to: number;
  readonly radius: number;
}

/** For a bar that lies down, both directions change places. */
const barPath = ({ at, size, from, to, radius }: Bar, isHorizontal: boolean): string => {
  const point = (a: number, b: number): string => (isHorizontal ? `${b} ${a}` : `${a} ${b}`);
  const round = Math.min(radius, size / 2, Math.abs(to - from));
  const inner = to + Math.sign(from - to) * round;
  const end = at + size;
  return round > 0
    ? `M${point(at, from)}L${point(at, inner)}Q${point(at, to)} ${point(at + round, to)}` +
        `L${point(end - round, to)}Q${point(end, to)} ${point(end, inner)}L${point(end, from)}Z`
    : `M${point(at, from)}L${point(at, to)}L${point(end, to)}L${point(end, from)}Z`;
};

/** Between bars that touch, in pixels. */
const GAP = 2;
/** How much of the room of a group its bars take, and how thick one can be. */
const SHARE = 0.72;
const THICKEST = { beside: 32, stacked: 40 };

/** What all bars of a chart need. */
export interface BarOptions {
  readonly series: readonly ShownSeries[];
  readonly spans: readonly Span[];
  readonly places: ArrayLike<number>;
  /** How much room a group has. */
  readonly step: number;
  readonly up: Scale;
  readonly isStacked: boolean;
  readonly isHorizontal: boolean;
  readonly radius: number;
}

/** Where the bars of a series are, from the middle of their group, and how thick they are. */
const slotOf = (
  one: ShownSeries,
  { series, step, isStacked }: BarOptions,
): { readonly start: number; readonly size: number } => {
  const bars = series.filter(({ shape }) => shape === "bars");
  const slots = isStacked ? 1 : bars.length;
  const size = Math.max(
    0.5,
    Math.min(
      isStacked ? THICKEST.stacked : THICKEST.beside,
      (step * SHARE - GAP * (slots - 1)) / slots,
    ),
  );
  const slot = isStacked ? 0 : bars.indexOf(one);
  return { start: -(slots * size + (slots - 1) * GAP) / 2 + slot * (size + GAP), size };
};

/** Whether a place in the plot is on the bar of a series in this row. */
export const isOnBar = (
  one: ShownSeries,
  options: BarOptions,
  { row, x, y }: { readonly row: number; readonly x: number; readonly y: number },
): boolean => {
  const { series, spans, places, up, isHorizontal } = options;
  const [along, across] = isHorizontal ? [y, x] : [x, y];
  const { start, size } = slotOf(one, options);
  const from = (places[row] ?? 0) + start;
  const span = spans[series.indexOf(one)];
  const ends = [up(span?.from[row] ?? 0), up(span?.to[row] ?? Number.NaN)];
  return (
    along >= from &&
    along <= from + size &&
    across >= Math.min(...ends) &&
    across <= Math.max(...ends)
  );
};

/** The bars of one series, as one path. */
export const barsPath = (one: ShownSeries, options: BarOptions): string => {
  const { series, spans, places, up, isStacked, isHorizontal, radius } = options;
  const { start, size } = slotOf(one, options);
  const span = spans[series.indexOf(one)];
  /** Those that can lie on this one. */
  const later = isStacked
    ? series
        .slice(series.indexOf(one) + 1)
        .filter(({ shape }) => shape === "bars")
        .map((other) => spans[series.indexOf(other)])
    : [];
  const paths = Array.from(span?.to ?? [], (to, row) => {
    const from = span?.from[row] ?? 0;
    if (Number.isNaN(to)) return "";
    const isOutermost = !later.some(
      (other) =>
        Math.sign((other?.to[row] ?? 0) - (other?.from[row] ?? 0)) === Math.sign(to - from),
    );
    const [low, high] = [up(from), up(to)];
    const gap = from === 0 ? 0 : Math.sign(high - low) * Math.min(GAP, Math.abs(high - low));
    const at = (places[row] ?? 0) + start;
    const bar = { at, size, from: low + gap, to: high, radius: isOutermost ? radius : 0 };
    return barPath(bar, isHorizontal);
  });
  return paths.join("");
};
