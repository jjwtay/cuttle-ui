/**
 * The only module that imports d3-shape. An app that shows a chart or a donut installs it itself,
 * so the build does not bundle it. The types are our own, as those of d3-array.
 */
import {
  arc,
  area,
  curveLinear,
  curveMonotoneX,
  line,
  pie,
  symbol,
  symbolCircle,
  symbolDiamond,
  symbolSquare,
  symbolTriangle,
} from "d3-shape";

/** Where something is, for the number of a row. `NaN` leaves a gap. */
export type PlaceOf = (row: number) => number;

/** The path of a line through these rows. */
export const linePath = (
  rows: readonly number[],
  { x, y, isSmooth }: { readonly x: PlaceOf; readonly y: PlaceOf; readonly isSmooth: boolean },
): string =>
  line<number>(x, y)
    .defined((row) => !Number.isNaN(y(row)))
    .curve(isSmooth ? curveMonotoneX : curveLinear)(rows as number[]) ?? "";

/** The path of what is between two lines. */
export const areaPath = (
  rows: readonly number[],
  {
    x,
    from,
    to,
    isSmooth,
  }: {
    readonly x: PlaceOf;
    readonly from: PlaceOf;
    readonly to: PlaceOf;
    readonly isSmooth: boolean;
  },
): string =>
  area<number>(x, from, to)
    .defined((row) => !Number.isNaN(to(row)))
    .curve(isSmooth ? curveMonotoneX : curveLinear)(rows as number[]) ?? "";

const SYMBOLS = [symbolCircle, symbolSquare, symbolTriangle, symbolDiamond] as const;
/** A dot. Every series has another shape, so that the color is not the only difference. */
export const dotPath = (series: number, size: number): string =>
  symbol(SYMBOLS[series % SYMBOLS.length], size)() ?? "";

/** The outside of a donut, around its middle. The drawing gets larger with its element. */
export const DONUT_RADIUS = 100;

/** The paths of the slices of a donut, from the top and in their order. */
export const slicePaths = (
  values: readonly number[],
  { inner, corner }: { readonly inner: number; readonly corner: number },
): readonly string[] => {
  const slice = arc<{ readonly startAngle: number; readonly endAngle: number }>()
    .innerRadius(inner)
    .outerRadius(DONUT_RADIUS)
    .cornerRadius(corner);
  const angles = pie<number>().sortValues(null)([...values]);
  return angles.map(({ startAngle, endAngle }) =>
    endAngle > startAngle ? (slice({ startAngle, endAngle }) ?? "") : "",
  );
};
