/** How the designs to choose a time from are laid out. The themes give them their colors. */
import { space, strong } from "../css.js";
import { CHOSEN } from "./chosen.js";
import { FACE } from "./clock-face.js";
import { ACROSS } from "./time-keys.js";

const WITHOUT_SCROLLBAR = "scrollbar-width: none; overscroll-behavior: contain;";

const tiles = `
  [data-view="tiles"] { display: grid; gap: ${space(12)}; padding: ${space(12)}; }
  .head { display: flex; align-items: center; justify-content: space-between; min-height: 28px; margin-bottom: ${space(6)}; }
  [data-view="tiles"] [part="column"] {
    display: grid;
    grid-template-columns: repeat(${ACROSS}, minmax(0, var(--_cell)));
    gap: 4px;
    /* Every minute is too much to see at once. Half a row says that there is more. */
    max-height: calc(var(--_cell) * 4.5);
    overflow-y: auto;
    scrollbar-width: thin;
  }
  [data-view="tiles"] [part~="cell"] { min-height: calc(var(--_cell) - 4px); }
`;
const columns = `
  [data-view="columns"] { display: flex; gap: 4px; justify-content: center; padding: ${space(10)} ${space(12)}; }
  .list { text-align: center; }
  .list [part="heading"] { display: block; min-height: 1.5em; }
  :is([data-view="columns"], [data-view="list"]) [part="column"] {
    box-sizing: border-box;
    display: grid;
    gap: 2px;
    align-content: start;
    overflow-y: auto;
  }
  /* Five whole rows, with the chosen one in the middle. */
  [data-view="columns"] [part="column"] {
    height: calc(var(--_cell) * 5 + 8px);
    padding-block: calc(var(--_cell) * 2 + 4px);
    mask-image: linear-gradient(rgb(0 0 0 / 25%), black 30%, black 70%, rgb(0 0 0 / 25%));
    ${WITHOUT_SCROLLBAR}
  }
  [data-view="columns"] [part~="cell"] { min-width: 56px; min-height: var(--_cell); }
  [data-view="list"] { padding-block: ${space(6)}; }
  [data-view="list"] [part="column"] {
    min-width: 148px;
    max-height: calc(var(--_cell) * 7 + 12px);
    padding-inline: ${space(6)};
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
  [data-view="list"] [part~="cell"] { min-height: var(--_cell); padding-inline: ${space(14)}; }
`;
/** `wheels.ts` says how far each choice is from the middle, in rows, with `--_away`. */
const wheels = `
  [data-view="wheels"] {
    position: relative;
    box-sizing: border-box;
    display: flex;
    gap: 4px;
    justify-content: center;
    min-width: 200px;
    padding: ${space(10)} ${space(14)};
  }
  [part="band"] {
    position: absolute;
    top: 50%;
    inset-inline: ${space(10)};
    height: var(--_cell);
    border-radius: var(--_corner);
    translate: 0 -50%;
  }
  [data-view="wheels"] [part="column"] {
    box-sizing: border-box;
    min-width: 60px;
    height: calc(var(--_cell) * 5);
    padding-block: calc(var(--_cell) * 2);
    overflow-y: scroll;
    border-radius: var(--_corner);
    scroll-snap-type: y mandatory;
    ${WITHOUT_SCROLLBAR}
  }
  [data-view="wheels"] [part~="cell"] {
    --_far: max(var(--_away, 0), -1 * var(--_away, 0));
    height: var(--_cell);
    padding-inline: ${space(4)};
    font-size: 1.25rem;
    opacity: max(0.12, 1 - var(--_far) * 0.33);
    scroll-snap-align: center;
    transform: perspective(400px) rotateX(calc(var(--_away, 0) * -20deg)) scale(calc(1 - var(--_far) * 0.06));
  }
  [data-view="wheels"]:not([data-empty]) [part~="cell"][data-middle] { font-weight: var(--cuttle-font-weight-strong); }
  @media (prefers-reduced-motion: reduce) { [data-view="wheels"] [part~="cell"] { transform: none; } }
`;
const clock = `
  [data-view="clock"] { display: grid; gap: ${space(14)}; justify-items: center; padding: ${space(16)}; }
  .row { display: flex; flex-wrap: wrap; gap: ${space(14)}; align-items: center; justify-content: center; }
  /* A time goes from left to right in every language. */
  .digits { display: flex; gap: ${space(6)}; align-items: center; direction: ltr; font-size: 2rem; }
  .digits [part~="number"] { min-width: 68px; height: 56px; padding-inline: ${space(4)}; cursor: pointer; }
  [data-many] .digits [part~="number"] { min-width: 52px; }
  [part="dial"] {
    position: relative;
    box-sizing: border-box;
    width: ${FACE.size}px;
    height: ${FACE.size}px;
    outline: none;
    border-radius: 50%;
    cursor: pointer;
    touch-action: none;
  }
  [part="dial"] > * {
    --_radius: ${FACE.outer}px;
    --_angle: calc(var(--_turn) * 1turn);
  }
  [part="dial"] > [data-inner] { --_radius: ${FACE.inner}px; }
  [part="hand"] {
    position: absolute;
    bottom: 50%;
    left: calc(50% - 1px);
    width: 2px;
    height: var(--_radius);
    rotate: var(--_angle);
    transform-origin: bottom;
  }
  /* In the middle, and at the end when it is between two numbers. */
  [part="hand"]::before, [part="hand"][data-between]::after {
    position: absolute;
    left: -3px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: inherit;
    content: "";
  }
  [part="hand"]::before { bottom: -4px; }
  [part="hand"]::after { top: -4px; }
  [part="dial"] [part~="cell"] {
    --_size: 36px;
    position: absolute;
    top: calc(50% - var(--_size) / 2);
    left: calc(50% - var(--_size) / 2);
    width: var(--_size);
    height: var(--_size);
    border-radius: 50%;
    font-size: 0.9375rem;
    /* The place on the dial counts, because the numbers of all minutes lie over each other. */
    pointer-events: none;
    translate: calc(sin(var(--_angle)) * var(--_radius)) calc(cos(var(--_angle)) * -1 * var(--_radius));
  }
  [part="dial"] [data-inner] { --_size: 28px; font-size: 0.75rem; }
  [part="dial"] [data-minor]:not([aria-selected="true"]) { opacity: 0; }
`;
const arrows = `
  [data-view="arrows"] { padding: ${space(12)} ${space(16)}; }
  .unit { display: grid; justify-items: center; }
  .unit [part~="number"] { width: 64px; height: 52px; font-size: 1.75rem; }
  [part~="number"]::placeholder { color: var(--cuttle-color-on-surface-muted); opacity: 1; }
  [part~="step"] {
    all: unset;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    width: 64px;
    height: var(--_cell);
    border-radius: var(--_corner);
    color: var(--cuttle-color-on-surface-muted);
    cursor: pointer;
  }
  [part="step-icon"] { width: 20px; height: 20px; }
`;

/** Before the theme. */
export const timeBase = `
  [part="time"] {
    /* The height of a choice. */
    --_cell: 36px;
    --_corner: min(var(--cuttle-radius-control), 12px);
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
  }
  @media (pointer: coarse) { [part="time"] { --_cell: 44px; } }
  [part="heading"] {
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.75rem;
    font-weight: var(--cuttle-font-weight-strong);
    line-height: 1.5;
  }
  [part="column"] { position: relative; outline: none; }
  [part="column"]::-webkit-scrollbar { width: 6px; }
  :is([data-view="columns"], [data-view="wheels"]) [part="column"]::-webkit-scrollbar { display: none; }
  [part~="cell"] {
    box-sizing: border-box;
    display: grid;
    place-items: center;
    outline: none;
    border-radius: var(--_corner);
    color: var(--cuttle-color-on-surface);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.2;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  [part~="cell"][aria-disabled="true"] { cursor: default; opacity: 0.38; }
  [part~="number"] {
    all: unset;
    box-sizing: border-box;
    border-radius: var(--_corner);
    color: var(--cuttle-color-on-surface);
    text-align: center;
  }
  [data-empty] button[part~="number"] { color: var(--cuttle-color-on-surface-muted); }
  :is([part~="cell"], [part~="number"], [part~="step"]):focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  ${tiles}
  ${columns}
  ${wheels}
  ${clock}
  ${arrows}
`;
/** Windows high contrast mode, after the theme. */
export const timeForcedColors = `
  ${strong(`${CHOSEN}, [part~="number-current"]`)} { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  [data-view] [part~="cell"]:not([data-minor]) { opacity: 1; }
  [part~="cell"][aria-disabled="true"] { color: GrayText; }
  :is([part~="number"], [part="dial"], [data-view="tiles"] [part~="cell"]) { border: 1px solid ButtonBorder; }
  [part="band"] { border-block: 2px solid Highlight; }
  [part="hand"] { forced-color-adjust: none; background: Highlight; }
  [data-view="columns"] [part="column"] { mask-image: none; }
`;
