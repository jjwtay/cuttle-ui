/** The small sign of a series in the legend, beside its values and at the end of its line. */
import { dotPath } from "../d3-shape.js";
import { svg } from "../lit.js";
import { lookOf, patternOf } from "./series-look.js";
import type { ShownSeries } from "./series.js";

/** A short line, a dot or a square, in the color of the series. */
export const keyOf = (series: ShownSeries): unknown => {
  const { shape, at } = series;
  const inside =
    shape === "line"
      ? svg`<path class="stroke" d="M-8 0H8" />`
      : shape === "dots"
        ? svg`<path class="fill" d=${dotPath(at, 60)} />`
        : svg`<rect class="fill" x="-6" y="-6" width="12" height="12" rx="2" />
            <rect class="over" x="-6" y="-6" width="12" height="12" rx="2" fill=${patternOf(at)} />`;
  return svg`<svg part="mark" width="18" height="12" viewBox="-9 -6 18 12" style=${lookOf(series)} aria-hidden="true">${inside}</svg>`;
};
