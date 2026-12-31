/** The styles of the chart that are the same in every theme. */
import { ink, space } from "../css.js";
import { forcedPatternStyles, patternStyles } from "./series-look.js";

const SURFACE = "var(--cuttle-color-surface)";
const INK = "var(--cuttle-color-on-surface)";
const MUTED = "var(--cuttle-color-on-surface-muted)";

export const base = `
  ${patternStyles}
  :host { display: block; }
  [part="base"] {
    /* What a theme changes: see the contract. */
    --_bar-radius: 4;
    --_grid: ${ink("12%", SURFACE)};
    --_axis: var(--_grid);
    --_tip: var(--cuttle-color-surface-raised);
    --_tip-ink: ${INK};
    --_tip-border: var(--cuttle-color-border);
    --_tip-radius: var(--cuttle-radius-control);
    display: flex;
    flex-direction: column;
    height: 100%;
    color: ${INK};
    font-family: var(--cuttle-font-family);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.5;
  }
  [part="header"] { display: flex; gap: ${space(8)}; align-items: center; margin-bottom: ${space(4)}; }
  [part="label"] { flex: 1; min-width: 0; font-size: 1rem; font-weight: 600; }
  [part="legend"] { display: flex; flex-wrap: wrap; gap: ${space(4)}; margin-inline-start: ${space(-8)}; }
  [part="legend-item"] {
    display: flex;
    gap: ${space(6)};
    align-items: center;
    min-height: 28px;
    padding: 0 ${space(8)};
    border: 0;
    border-radius: var(--cuttle-radius-control);
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  @media (hover: hover) { [part="legend-item"]:hover { background-color: ${ink("8%")}; } }
  [part="legend-item"][aria-pressed="false"] { color: ${MUTED}; text-decoration: line-through; }
  [part="legend-item"][aria-pressed="false"] [part="mark"] { opacity: 0.35; }
  [part="legend-value"] { min-width: 4.5em; font-variant-numeric: tabular-nums; text-align: start; }
  :is([part="legend-item"], [part="plot"]):focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }

  /* The texts at the axes are measured in this font. */
  .body { position: relative; flex: 1 1 288px; min-height: 120px; margin-top: ${space(12)}; font-size: 0.75rem; }
  .body[hidden] { display: none; }
  .picture { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; direction: ltr; }
  [part="plot"] { position: absolute; touch-action: pan-y; }
  [part="empty"] { display: grid; position: absolute; inset: 0; place-content: center; color: ${MUTED}; font-size: var(--cuttle-font-size-md); }
  [part="mark"] { flex: none; }

  [part="axis-label"] { fill: ${MUTED}; font-variant-numeric: tabular-nums; }
  [part="line-name"] { fill: ${INK}; font-size: var(--cuttle-font-size-md); }
  :is([part="grid-line"], [part="axis-line"]) { fill: none; stroke: var(--_grid); shape-rendering: crispEdges; }
  [part="axis-line"] { stroke: var(--_axis); }
  :is([part="line"], .stroke) { fill: none; stroke: var(--_series); stroke-linejoin: round; stroke-width: 2px; }
  [data-patterns] :is([part="line"], .stroke) { stroke-dasharray: var(--_dash); }
  .edge { fill: none; stroke: ${SURFACE}; stroke-width: 6px; }
  :is([part="bar"], .fill) { fill: var(--_series); }
  [part="area"] { fill: color-mix(in srgb, var(--_series) 28%, ${SURFACE}); }
  [part="dot"] { fill: var(--_series); fill-opacity: 0.8; stroke: ${SURFACE}; stroke-width: 1px; }
  [part="later"] { opacity: 0.22; }
  :is([part="now"], [part="cross"]) { fill: none; stroke: ${INK}; }
  [part="cross"] { stroke: ${MUTED}; }
  [part="target"] { fill: none; stroke: ${MUTED}; stroke-dasharray: 6 4; stroke-width: 1.5px; }
  [part="target-label"] { fill: ${INK}; stroke: ${SURFACE}; stroke-width: 4px; paint-order: stroke; }
  [part="band"] { fill: ${INK}; fill-opacity: 0.06; }
  [part="point"] { fill: var(--_series); stroke: ${SURFACE}; stroke-width: 2px; }

  [part="tip"] {
    box-sizing: border-box;
    position: absolute;
    z-index: 1;
    min-width: 120px;
    max-width: 100%;
    padding: ${space(8)} ${space(12)};
    border: 1px solid var(--_tip-border);
    border-radius: var(--_tip-radius);
    background-color: var(--_tip);
    box-shadow: 0 4px 14px color-mix(in srgb, var(--cuttle-color-shadow) 18%, transparent);
    color: var(--_tip-ink);
    font-size: 0.8125rem;
    pointer-events: none;
    white-space: nowrap;
  }
  [part="tip-title"] { display: block; }
  [part="tip-item"] { display: flex; gap: ${space(8)}; align-items: center; }
  [part="tip-value"] { flex: 1; font-variant-numeric: tabular-nums; text-align: end; }
`;
export const forcedColors = `
  ${forcedPatternStyles}
  .picture, [part="mark"] { color: CanvasText; }
  :is([part="line"], .stroke) { stroke: CanvasText; stroke-dasharray: var(--_dash); }
  :is([part="now"], [part="cross"], [part="target"], [part="axis-line"]) { stroke: CanvasText; }
  [part="grid-line"] { stroke: GrayText; stroke-opacity: 0.4; }
  .edge { stroke: Canvas; }
  :is([part="bar"], [part="dot"], [part="point"], .fill) { fill: CanvasText; fill-opacity: 1; stroke: Canvas; }
  [part="area"] { fill: GrayText; }
  :is([part="axis-label"], [part="line-name"], [part="target-label"]) { fill: CanvasText; stroke: none; }
  [part="band"] { fill: none; stroke: Highlight; stroke-width: 2px; }
  [part="legend"] { margin-inline-start: 0; }
  [part="legend-item"] { border: 1px solid ButtonBorder; }
  [part="legend-item"][aria-pressed="false"] { color: GrayText; }
  [part="legend-item"]:focus-visible, [part="plot"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="tip"] { border: 1px solid CanvasText; }
`;
