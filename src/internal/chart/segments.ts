/** The parts of a whole, and the legend that says what they are. */
import { space } from "../css.js";
import { html } from "../lit.js";
import { colorOf, forcedPatternStyles, patternOf, patternStyles } from "./series-look.js";

/** One part of a whole. */
export interface ChartSegment {
  /** Its name. */
  readonly label: string;
  /** How much it is. */
  readonly value: number;
  /** Any color that CSS knows. Default: the colors of series, in their order. */
  readonly color?: string;
}

/** A box in the color of a segment, with its pattern over it. */
export const segmentBox = (
  part: string,
  { color }: Pick<ChartSegment, "color">,
  at: number,
  size = "",
): unknown =>
  html`<span part=${part} style="--_series: ${colorOf(at, color)}; ${size}"
    ><svg class="over" width="100%" height="100%" aria-hidden="true">
      <rect width="100%" height="100%" fill=${patternOf(at)} /></svg
  ></span>`;

/** The segments beside each other, each with its share of `whole`. */
export const segmentBoxes = (segments: readonly ChartSegment[], whole: number): unknown =>
  segments.map((segment, at) =>
    segmentBox("segment", segment, at, `width: ${(100 * Math.max(0, segment.value)) / whole}%`),
  );

/** A list with the name and the value of each. */
export const segmentLegend = (
  segments: readonly ChartSegment[],
  write: (value: number) => string,
): unknown =>
  html`<ul part="legend">
    ${segments.map(
      (segment, at) =>
        html`<li part="legend-item">
          ${segmentBox("mark", segment, at)}
          <span>${segment.label}</span>
          <b part="legend-value">${write(segment.value)}</b>
        </li>`,
    )}
  </ul>`;

export const segmentStyles = `
  ${patternStyles}
  [part="segment"], [part="mark"] { display: block; overflow: hidden; background-color: var(--_series); }
  [part="mark"] { flex: none; width: 10px; height: 10px; border-radius: 2px; }
  /* Large enough to see its pattern. */
  [data-patterns] [part="mark"] { width: 16px; height: 16px; }
  [part="legend"] { display: flex; flex-wrap: wrap; gap: ${space(4)} ${space(16)}; margin: 0; padding: 0; list-style: none; }
  [part="legend-item"] { display: flex; gap: ${space(6)}; align-items: center; }
  [part="legend-value"] { font-variant-numeric: tabular-nums; }
`;
export const forcedSegmentStyles = `
  ${forcedPatternStyles}
  [part="segment"], [part="mark"] { forced-color-adjust: none; background: CanvasText; }
  [part="mark"] { width: 16px; height: 16px; }
`;
