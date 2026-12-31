/** How the designs to choose a color from are laid out. The themes give them their corners. */
import { space } from "../css.js";
import { RAIL_EDGE } from "./rail.js";

const HUES = "#f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00";
/** Shows where a color lets something through. */
const CHECKS = "repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 12px 12px";

/** The color that is chosen now, beside its code. */
export const sampleBase = `
  [part="sample"] {
    box-sizing: border-box;
    flex: none;
    background: linear-gradient(var(--_color), var(--_color)), ${CHECKS};
    color: var(--cuttle-color-on-surface-muted);
  }
  /* No color is a line through an empty box. */
  [part="sample"][data-none] {
    background: linear-gradient(to top right, transparent calc(50% - 1px), currentColor calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px));
  }
`;
/** What shows a color is what it is, also where the system chooses the colors. */
export const sampleForcedColors = `
  [part="sample"] { forced-color-adjust: none; box-shadow: 0 0 0 1px CanvasText; color: CanvasText; }
`;

/** Before the theme. */
export const colorBase = `
  :host { display: inline-block; max-width: 100%; }
  [part="base"] {
    /* White with a dark edge can be seen on every color. */
    --_ring: 0 0 0 3px #fff, 0 0 0 4px rgb(0 0 0 / 60%);
    box-sizing: border-box;
    display: grid;
    gap: ${space(12)};
    /* Twelve colors beside each other, each large enough for a finger. */
    width: 288px;
    max-width: 100%;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.4;
  }
  ${sampleBase}

  /* What is dragged is the same in every language, as on a map. */
  [part~="rail"], [part="area"], [part="wheel"] {
    position: relative;
    direction: ltr;
    -webkit-tap-highlight-color: transparent;
  }
  [part~="rail"] {
    height: ${2 * RAIL_EDGE}px;
    border-radius: 99px;
    background: var(--_colors), ${CHECKS};
    cursor: pointer;
    /* A finger that moves up or down still scrolls. */
    touch-action: pan-y;
  }
  [part~="rail"]::before { position: absolute; inset: -4px 0; content: ""; }
  [part="area"], [part="wheel"] { cursor: crosshair; touch-action: none; }
  [part="area"] {
    height: 160px;
    background: linear-gradient(transparent, #000), linear-gradient(to right, #fff, transparent), var(--_hue);
  }
  [part="wheel"] {
    width: 200px;
    aspect-ratio: 1;
    margin-inline: auto;
    border-radius: 50%;
    background:
      linear-gradient(rgb(0 0 0 / var(--_dark)), rgb(0 0 0 / var(--_dark))),
      radial-gradient(closest-side, #fff, transparent),
      conic-gradient(from 90deg, ${HUES});
  }
  [part="knob"] {
    position: absolute;
    box-sizing: border-box;
    width: ${2 * RAIL_EDGE}px;
    height: ${2 * RAIL_EDGE}px;
    border: 3px solid #fff;
    border-radius: 50%;
    background: var(--_color);
    box-shadow: 0 0 0 1px rgb(0 0 0 / 55%), 0 1px 3px rgb(0 0 0 / 40%);
    pointer-events: none;
  }
  [data-empty] [part="knob"] { visibility: hidden; }
  [part~="rail"] [part="knob"] { left: calc(var(--_at) * (100% - ${2 * RAIL_EDGE}px)); }
  :is([part="area"], [part="wheel"]) [part="knob"] {
    left: calc(var(--_x) * 100% - ${RAIL_EDGE}px);
    top: calc(var(--_y) * 100% - ${RAIL_EDGE}px);
  }
  input[type="range"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    min-height: 24px;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }
  :is([part~="rail"], [part="area"], [part="wheel"]):has(input:focus-visible), [part~="swatch"]:focus-visible {
    z-index: 2;
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: 2px;
  }

  [part="swatches"], [part="families"], [part="shades"], [part="grid"] {
    display: grid;
    grid-template-columns: repeat(var(--_across), minmax(0, 1fr));
    gap: 6px;
  }
  [part~="swatch"] {
    position: relative;
    box-sizing: border-box;
    display: grid;
    place-content: center;
    min-width: 0;
    aspect-ratio: 1;
    outline: none;
    background: var(--_color);
    color: var(--_ink);
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  [part="families"] { gap: 8px; justify-items: center; }
  [part~="family"] { width: 32px; }
  [part~="shade"] { aspect-ratio: auto; height: 36px; font-size: 0.75rem; line-height: 1; }
  [part="grid"] { gap: 0; }
  /* A check, in the color that can be seen on it. */
  [part~="swatch-selected"]:not([part~="shade"], [part~="cell"])::after {
    width: 5px;
    height: 10px;
    margin-top: -3px;
    border: solid currentColor;
    border-width: 0 2px 2px 0;
    rotate: 45deg;
    content: "";
  }
  [part~="shade"][part~="swatch-selected"] { outline: 2px solid var(--cuttle-color-on-surface); outline-offset: 2px; }

  .code { display: flex; gap: ${space(8)}; align-items: center; }
  .code [part="sample"] { width: 32px; height: 32px; }
  [part="dropper-icon"] { width: 20px; height: 20px; }
  [part="code"] { flex: 1 1 0; min-width: 0; }
  .amount { display: grid; grid-template-columns: 1fr 64px; gap: 4px ${space(8)}; align-items: center; }
  .amount [part~="rail"] { grid-row: 2; grid-column: 1; }
  .amount [part="number"] { grid-row: 1 / 3; grid-column: 2; }
`;

/** Windows high contrast mode, after the theme. What shows a color keeps it. */
export const colorForcedColors = `
  ${sampleForcedColors}
  [part~="rail"], [part="area"], [part="wheel"], [part="knob"], [part="grid"], [part~="swatch"] { forced-color-adjust: none; }
  [part~="rail"], [part="area"], [part="wheel"], [part="grid"], [part~="swatch"] { box-shadow: 0 0 0 1px CanvasText; }
  /* These would repeat the colors of what they are in. */
  [part~="rail"]::before, [part~="swatch"]::after { background: none; }
  [part~="cell"] { box-shadow: none; }
  [part="knob"] { box-shadow: 0 0 0 1px #000; }
  [part~="swatch"]:is(:hover, [part~="swatch-selected"]) { outline: 2px solid CanvasText; outline-offset: 2px; }
  [part~="cell"]:is(:hover, [part~="swatch-selected"]) { z-index: 1; }
  :is([part~="rail"], [part="area"], [part="wheel"]):has(input:focus-visible), [part~="swatch"]:focus-visible {
    outline: 3px solid Highlight;
    outline-offset: 2px;
  }
`;
