/** What the reader looks at, with a mouse, a finger or the keyboard. */
import type { ChartDrawing } from "./drawing.js";

/** A row, and in a chart with only dots also the number of the series among those that show. */
export interface Place {
  readonly row: number;
  readonly series?: number;
}

/** How far from a dot still counts, in pixels. */
const NEAR = 40;
/** How many steps Page Up and Page Down make through a chart. */
const PAGES = 10;

const isDots = ({ series }: ChartDrawing): boolean =>
  series.length > 0 && series.every(({ shape }) => shape === "dots");

/** Every dot, in the order of the rows. */
const dotsOf = ({ rows, series, heightOf }: ChartDrawing): readonly Required<Place>[] =>
  rows.flatMap((_, row) =>
    series.flatMap((__, at) => (Number.isNaN(heightOf(at, row)) ? [] : [{ row, series: at }])),
  );

/** The row that is nearest to a place along the axis. They go up, or down from right to left. */
const nearestRow = (places: Float64Array, at: number): number => {
  const isDown = (places[0] ?? 0) > (places.at(-1) ?? 0);
  let [low, high] = [0, places.length - 1];
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if ((places[middle] ?? 0) < at === isDown) high = middle;
    else low = middle;
  }
  const far = (row: number): number => Math.abs((places[row] ?? 0) - at);
  return far(high) < far(low) ? high : low;
};

/** What is at a place in the plot. */
export const placeNear = (drawing: ChartDrawing, x: number, y: number): Place | undefined => {
  if (drawing.rows.length === 0) return undefined;
  if (!isDots(drawing)) return { row: nearestRow(drawing.places, drawing.isHorizontal ? y : x) };
  let [nearest, least]: [Place | undefined, number] = [undefined, NEAR];
  for (const dot of dotsOf(drawing)) {
    const far = Math.hypot(
      (drawing.places[dot.row] ?? 0) - x,
      drawing.heightOf(dot.series, dot.row) - y,
    );
    if (far < least) [nearest, least] = [dot, far];
  }
  return nearest;
};

/** Where a key goes from here, or `undefined` when it is not one of ours. */
export const placeAfter = (
  drawing: ChartDrawing,
  now: Place | undefined,
  key: string,
): Place | undefined => {
  const places: readonly Place[] = isDots(drawing)
    ? dotsOf(drawing)
    : Array.from(drawing.places, (_, row) => ({ row }));
  const last = places.length - 1;
  if (last < 0) return undefined;
  const at = places.findIndex(({ row, series }) => row === now?.row && series === now.series);
  const page = Math.max(1, Math.round(places.length / PAGES));
  const isRtl = drawing.isRtl && !drawing.isHorizontal;
  const on = at + 1;
  const back = at < 0 ? last : at - 1;
  const steps: Readonly<Record<string, number>> = {
    ArrowRight: isRtl ? back : on,
    ArrowLeft: isRtl ? on : back,
    ArrowDown: on,
    ArrowUp: back,
    PageDown: at + page,
    PageUp: at < 0 ? last : at - page,
    Home: 0,
    End: last,
  };
  const to = steps[key];
  return to === undefined ? undefined : places[Math.min(last, Math.max(0, to))];
};
