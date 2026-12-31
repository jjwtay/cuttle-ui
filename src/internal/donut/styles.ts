/** The styles of the donut that are the same in every theme. */
import { segmentStyles, forcedSegmentStyles } from "../chart/segments.js";
import { ink, space } from "../css.js";

const SURFACE = "var(--cuttle-color-surface)";
const MUTED = "var(--cuttle-color-on-surface-muted)";

export const base = `
  ${segmentStyles}
  :host { display: block; }
  [part="base"] {
    /* What a theme changes: the corners of the slices. */
    --_corner: 0;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.5;
  }
  [part="label"] { display: block; margin-bottom: ${space(12)}; font-size: 1rem; font-weight: 600; }
  [part="label"].none { display: none; }
  .row { display: flex; flex-wrap: wrap; gap: ${space(24)} ${space(32)}; align-items: center; }
  [part="plot"] { position: relative; flex: none; width: 220px; max-width: 100%; aspect-ratio: 1; border-radius: 50%; container-type: inline-size; }
  [part="plot"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  .picture { display: block; width: 100%; height: 100%; overflow: visible; }
  .slice { transition: transform var(--cuttle-duration-fast), opacity var(--cuttle-duration-fast); }
  .slice.on { transform: scale(1.05); }
  .slice.off { opacity: 0.45; }
  [part~="slice"] { fill: var(--_series); stroke: ${SURFACE}; stroke-width: 2px; vector-effect: non-scaling-stroke; }
  .over { pointer-events: none; }
  [part="middle"] {
    display: grid;
    position: absolute;
    /* Inside of the hole. */
    inset: 21%;
    place-content: center;
    text-align: center;
    pointer-events: none;
  }
  /* A long number is smaller, so that it stays in the hole. */
  [part="middle-value"] { font-size: min(1.625rem, 90cqi / var(--_letters)); font-weight: 700; line-height: 1.2; white-space: nowrap; }
  [part="middle-label"] { overflow-wrap: anywhere; color: ${MUTED}; font-size: 0.8125rem; line-height: 1.3; }

  [part="legend"] { display: block; flex: 1 1 210px; min-width: 0; }
  [part~="legend-item"] {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto 3em;
    gap: ${space(8)};
    align-items: center;
    padding: 3px ${space(8)};
    border-radius: var(--cuttle-radius-control);
  }
  [part="mark"] { width: 12px; height: 12px; border-radius: 3px; }
  :is([part="legend-value"], [part="legend-share"]) { font-variant-numeric: tabular-nums; text-align: end; }
  [part="legend-share"], .names { color: ${MUTED}; }
  [part~="legend-item-active"] { background-color: ${ink("8%")}; }
  /* Gray is too faint on that. */
  [part~="legend-item-active"] :is([part="legend-share"], .names) { color: inherit; }
  [part="empty"] { color: ${MUTED}; }
  @media (prefers-reduced-motion: reduce) { .slice { transition: none; } }
`;
export const forcedColors = `
  ${forcedSegmentStyles}
  [part~="slice"] { fill: CanvasText; stroke: Canvas; }
  .slice.off { opacity: 1; }
  .slice.on [part~="slice"] { stroke: Highlight; stroke-width: 4px; }
  [part~="legend-item-active"] { outline: 2px solid Highlight; outline-offset: -2px; }
  [part="plot"]:focus-visible { outline: 2px solid Highlight; outline-offset: 6px; }
`;
