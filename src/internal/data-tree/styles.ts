/** The styles of a data tree that the regular tree does not have. */
import { mix, space } from "../css.js";
import { treeBase } from "../tree/styles.js";

/** Over whatever a theme gives something that a dragged row is over. */
const TINT = mix("var(--cuttle-color-primary)", "14%");

/**
 * The tree sets `--_pager` to the height of a pager. `--_pagers` is how many of them lie over the
 * bottom of the rows. It has two names, as the level has.
 */
export const dataTreeBase = `
  ${treeBase}
  :host { isolation: isolate; }
  [part="base"] { --_pagers: 0; }
  [part="base"][data-paged] { --_pagers: 1; }
  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* Without this, a press beside the name of a row selects the text that the pointer passes. */
  [part="base"][data-movable] { --_select: none; }
  [part="base"][data-dragging] { --_cursor: grabbing; cursor: grabbing; }
  /* Where the row goes that the reader drags. It has a sign at its start, as in no framework. */
  [part="drop-line"] {
    position: absolute;
    z-index: 3;
    box-sizing: border-box;
    height: 2px;
    margin-top: -1px;
    border-radius: 1px;
    background-color: var(--cuttle-color-primary-text);
    pointer-events: none;
  }
  [part="drop-line"]::before {
    position: absolute;
    inset-block-start: -3px;
    inset-inline-start: -6px;
    box-sizing: border-box;
    width: 8px;
    height: 8px;
    border: 2px solid var(--cuttle-color-primary-text);
    border-radius: 50%;
    background-color: var(--cuttle-color-surface);
    content: "";
  }
  [part="drop-line"][hidden] { display: none; }
  /* Beside the pointer. The tree sets where that is. */
  [part~="moving-name"] {
    position: fixed;
    inset: 0 auto auto 0;
    box-sizing: border-box;
    max-width: min(260px, calc(100vw - 16px));
    margin: 0;
    padding: ${space(4)} ${space(12)};
    overflow: hidden;
    border: 1px solid var(--cuttle-color-border);
    border-radius: var(--cuttle-radius-control);
    background-color: var(--cuttle-color-surface-raised);
    color: var(--cuttle-color-on-surface);
    box-shadow: var(--cuttle-shadow-2);
    font-family: var(--cuttle-font-family);
    font-size: 0.875rem;
    line-height: 1.4;
    text-overflow: ellipsis;
    white-space: nowrap;
    pointer-events: none;
  }
  [part~="moving-refused"] { opacity: 0.6; text-decoration: line-through; }
  /* Where the menu of a row opens. */
  .menu, .at { position: absolute; }
  .at { top: 0; left: 0; }
  [part="keys"] { color: var(--cuttle-color-on-surface-muted); font-size: 0.875em; }
  [part="folders"] { max-height: 50vh; overflow: auto; }
`;

/** Windows high contrast mode, after the theme. */
export const dataTreeForcedColors = `
  [part="drop-line"] { background-color: Highlight; }
  [part="drop-line"]::before { border-color: Highlight; }
  [part~="moving-refused"] { color: GrayText; opacity: 1; }
`;

/** A form is in line with the rows that could be there. */
export const dataTreeItemBase = `
  :host { --_around: var(--_pagers, 0); }
  /* Still to come, so it cannot be pressed. */
  :host([aria-hidden]) { pointer-events: none; }
  [part="row"] { scroll-margin-block-end: calc(var(--_around) * var(--_pager, 0px)); }
  [part="row"] { -webkit-user-select: var(--_select, auto); user-select: var(--_select, auto); }
  [part="row"], [part="arrow"], [part="more"] { cursor: var(--_cursor, pointer); }
  [data-paged] > [part="items"] { --_pagers: calc(var(--_around) + 1); }
  [part="skeleton"] { width: 60%; }
  [part="more"] {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: var(--cuttle-radius-control);
    opacity: 0;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="more-icon"] { width: 18px; height: 18px; stroke-width: 3; stroke-linecap: round; }
  [part="row"]:hover > [part="more"], [data-active] > [part="row"] > [part="more"], :host(:focus-visible) [part="row"] > [part="more"] { opacity: 1; }
  /* A finger opens the menu by holding the row, which would also select its text. */
  @media (hover: none) {
    [part="more"] { display: none; }
    [data-menu] > [part="row"] { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
  }
  [data-moving] > [part="row"] { opacity: 0.4; }
  [data-receiving] > [part="row"] {
    outline: 2px solid var(--cuttle-color-primary-text);
    outline-offset: -2px;
    background-image: linear-gradient(${TINT}, ${TINT});
  }
  /* The focus is in its menu. */
  [data-active] > [part="row"] { outline: var(--cuttle-focus-width) solid var(--cuttle-focus); outline-offset: calc(-1 * var(--cuttle-focus-width)); }
  [part="form"] {
    padding-block: ${space(4)} ${space(12)};
    padding-inline: calc(var(--_start) + var(--_level) * var(--_indent) + 24px + ${space(4)}) ${space(12)};
  }
  ::slotted([slot="form"]) { display: block; }
  @keyframes data-tree-found { from { background-color: ${mix("var(--cuttle-color-primary)", "35%")}; } }
  [data-found] > [part="row"] { animation: data-tree-found 1.5s; }
  @media (prefers-reduced-motion: reduce) {
    [data-found] > [part="row"] { outline: 2px solid var(--cuttle-color-primary); outline-offset: -2px; animation: none; }
  }
`;

/** Windows high contrast mode, after the theme. */
export const dataTreeItemForcedColors = `
  [part="more"]:hover { outline: 1px solid; outline-offset: -1px; }
  [data-found] > [part="row"] { outline: 2px solid Highlight; outline-offset: -2px; }
  [data-receiving] > [part="row"] { outline-color: Highlight; }
`;

/** It stays at the bottom for as long as its rows are in view. That of an outer row is under it. */
export const pagerBase = `
  :host {
    position: sticky;
    z-index: 2;
    bottom: calc((var(--_pagers, 1) - 1) * var(--_pager, 0px));
    background-color: var(--cuttle-color-surface);
  }
  [part="row"] { gap: 2px; cursor: var(--_cursor, default); }
  .lead { flex: none; width: 24px; }
  button, input {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-width: var(--_button, 24px);
    height: var(--_button, 24px);
    padding-inline: ${space(4)};
    border-radius: var(--cuttle-radius-control);
    color: var(--cuttle-color-on-surface-muted);
    font: inherit;
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    white-space: nowrap;
    -webkit-tap-highlight-color: transparent;
  }
  button:enabled { cursor: var(--_cursor, pointer); }
  [part~="previous"], [part~="next"] { padding: 0; }
  :is([part~="previous"], [part~="next"]) > .icon { width: 16px; height: 16px; }
  /* A dragged row is held over it. */
  [part~="previous-over"], [part~="next-over"] { outline: 2px solid var(--cuttle-color-primary-text); outline-offset: -2px; background-image: linear-gradient(${TINT}, ${TINT}); }
  .icon:dir(rtl) { transform: scaleX(-1); }
  [part="field"] { width: 6ch; min-width: 52px; border: 1px solid var(--cuttle-border-control); text-align: center; cursor: text; }
  [part="range"] {
    min-width: 0;
    margin-inline-start: ${space(4)};
    overflow: hidden;
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.75rem;
    font-weight: 400;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
/** Windows high contrast mode, after the theme. */
export const pagerForcedColors = `
  button:disabled { color: GrayText; opacity: 1; }
`;
