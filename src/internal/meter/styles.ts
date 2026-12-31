/** The styles of the meter that are the same in every theme. */
import { forcedSegmentStyles, segmentStyles } from "../chart/segments.js";
import { mix, space } from "../css.js";

const TRACK = mix("var(--_meter)", "18%", "var(--cuttle-color-surface)");

export const base = `
  ${segmentStyles}
  :host { display: block; }
  :host([shape="arc"]) { display: inline-block; vertical-align: middle; }
  [part="base"] {
    --_height: 8px;
    --_arc: 160px;
    position: relative;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.5;
  }
  [data-size="small"] { --_height: 4px; --_arc: 112px; }
  [data-size="large"] { --_height: 20px; --_arc: 224px; }
  [part="header"] { display: flex; gap: ${space(16)}; justify-content: space-between; margin-bottom: ${space(4)}; }
  [part="value"] { font-weight: 600; font-variant-numeric: tabular-nums; }
  [part="state"] { margin-top: ${space(4)}; color: var(--_meter); }
  [part="state"][hidden] { display: none; }
  [part="legend"] { margin-top: ${space(8)}; }

  div[part="track"] {
    display: flex;
    position: relative;
    height: var(--_height);
    overflow: hidden;
    border-radius: var(--_radius, 0);
    background-color: ${TRACK};
  }
  [data-segments] [part="track"] { gap: 2px; background-color: ${mix("var(--cuttle-color-on-surface)", "12%", "var(--cuttle-color-surface)")}; }
  div[part="fill"] {
    border-radius: inherit;
    background-color: var(--_meter);
    transition: width var(--cuttle-duration-normal), background-color var(--cuttle-duration-normal);
  }
  i[part="limit"] { position: absolute; width: 2px; height: 100%; margin-inline-start: -1px; background-color: var(--cuttle-color-surface); }

  [data-shape="arc"] { display: grid; justify-items: center; width: var(--_arc); text-align: center; }
  [data-shape="arc"] [part="header"] { display: contents; }
  [data-shape="arc"] svg { grid-area: 2 / 1; display: block; width: 100%; }
  [data-shape="arc"] svg:dir(rtl) { transform: scaleX(-1); }
  [data-shape="arc"] [part="value"] {
    grid-area: 2 / 1;
    margin-top: calc(var(--_arc) / 2);
    font-size: calc(var(--_arc) * 0.175);
    line-height: 1;
    translate: 0 -50%;
  }
  [data-shape="arc"][data-empty] [part="value"] { font-size: inherit; }
  [data-shape="arc"] [part="state"] { grid-row: 3; margin-top: calc(var(--_arc) * -0.05); }
  path { fill: none; }
  path:is([part="track"], [part="fill"]) { stroke-linecap: var(--_cap, round); stroke-width: 14; }
  path[part="track"] { stroke: ${TRACK}; }
  path[part="fill"] { stroke: var(--_meter); transition: stroke-dasharray var(--cuttle-duration-normal), stroke var(--cuttle-duration-normal); }
  path[part="fill"][hidden] { display: none; }
  path[part="limit"] { stroke: var(--cuttle-color-surface); stroke-width: 2; }
  @media (prefers-reduced-motion: reduce) { [part="fill"] { transition: none !important; } }
`;
export const forcedColors = `
  ${forcedSegmentStyles}
  div[part="track"] { box-sizing: content-box; border: 1px solid CanvasText; }
  div[part="fill"] { forced-color-adjust: none; background: Highlight; }
  i[part="limit"] { forced-color-adjust: none; background: CanvasText; }
  path[part="track"] { stroke: GrayText; stroke-width: 4; }
  path[part="fill"] { stroke: Highlight; }
  path[part="limit"] { stroke: CanvasText; }
`;
