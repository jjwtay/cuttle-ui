/** The styles of a data grid that are the same in every theme. */
import { mix, space } from "../css.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";

/**
 * A theme sets `--_row` and `--_head`, the heights, `--_pad`, the room beside a text, and `--_line`
 * for the lines. A page can set the first three with `--cuttle-grid-row-height`,
 * `--cuttle-grid-header-height` and `--cuttle-grid-cell-padding`. Without a height from the page the grid has one of its own, because it only draws
 * what is in view.
 */
export const dataGridBase = `
  :host { display: block; height: 400px; }
  :host([hidden]) { display: none; }
  [part="base"] {
    --_row: 44px;
    --_head: 44px;
    --_pad: ${space(12)};
    --_line: 1px solid var(--cuttle-color-border);
    --_box: 18px;
    --_box-line: 1px;
    --_box-radius: 2px;
    box-sizing: border-box;
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    background-color: var(--cuttle-color-surface);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  /* A background of the page on the grid or on a row also shows in what stays in view. */
  .view, [part="grid"], .head, .body, [part="header-row"], [part~="row"] { background-color: inherit; }
  .view { position: relative; display: flex; flex: 1 1 auto; flex-direction: column; min-height: 0; }
  /* Until they have loaded, they only keep their place. */
  [part="toolbar"]:not(:defined), [part="pages"]:not(:defined) { display: block; }
  [part="toolbar"], [part="pages"] { flex: none; box-sizing: border-box; min-height: 48px; padding: ${space(8)} var(--_pad); }
  [part="toolbar"] { border-bottom: var(--_line); }
  [part="toolbar"][hidden] { display: none; }
  [part="pages"] { border-top: var(--_line); font-size: 0.875rem; }
  [part="grid"] { flex: 1 1 auto; min-height: 0; overflow: auto; outline: none; }
  /* What is above something else in a row is still under the headers. */
  .body { position: relative; z-index: 0; }
  .head { position: sticky; z-index: 2; top: 0; }
  .head, .body { min-width: var(--_width); }
  [part="header-row"], [part~="row"] {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: var(--_columns);
    width: 100%;
    border-bottom: var(--_line);
  }
  [part="header-row"] { height: var(--cuttle-grid-header-height, var(--_head)); }
  [part~="row"] { --_tint: transparent; position: absolute; height: var(--cuttle-grid-row-height, var(--_row)); }
  /* The tint is over the background of a cell, which can be that of the page, and behind its text.
     Not a pseudo-element: with one, text cannot be selected up to its end. */
  [part~="row"] > .cell {
    box-shadow: inset 0 0 0 100vmax var(--_press, transparent), inset 0 0 0 100vmax var(--_tint);
  }
  [data-choosable]:active { --_press: ${mix("currentColor", "18%")}; }
  /* The room beside the last column, when all have a width. */
  [part~="row"]::after { display: var(--_rest, none); background-color: var(--_tint); content: ""; }
  /* Its edge is partly outside it. What is in it can use the room beside it, and no more. */
  [part~="header"].cell { position: relative; overflow: visible; }
  [part~="header"] > :not([part="resizer"]), [part~="header"] ::slotted(*) { clip-path: inset(0 calc(-1 * var(--cuttle-grid-cell-padding, var(--_pad)))); }
  [part~="header"] ::slotted(*) { flex: 1 1 auto; }
  [part~="header"][data-numeric] { text-align: end; }
  [part~="header"]:is(:hover, :focus-within) { --_active: 1; }
  /* Holding a finger on it lifts it, and is not for the browser. */
  [part~="header"].cell { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
  /* Above those that scroll. Without room to stay, its distance is not set, and it scrolls too. */
  .cell[data-pinned] { position: sticky; z-index: var(--_level, 1); background-color: inherit; }
  [data-pinned="start"] { border-inline-end: var(--_edge, 0); }
  [data-pinned="end"] { border-inline-start: var(--_edge, 0); }
  [part="base"][data-borders="all"] { border: var(--_line); }
  [part="base"][data-borders="none"] { --_line: 0 solid transparent; }
  [data-borders="all"] .cell:not(:last-child), [data-borders="all"][data-rest] .cell { border-inline-end: var(--_line); }
  [data-borders="all"] .cell[data-pinned="end"] { margin-inline-start: var(--_lap, 0); }
  /* It is on both sides of the line between two headers, and above the next one. */
  [part="resizer"] {
    position: absolute;
    z-index: 1;
    inset-block: 0;
    inset-inline-end: -8px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    width: 16px;
    padding-inline-start: 7px;
    cursor: col-resize;
    touch-action: none;
    user-select: none;
  }
  /* Outside the last one there is nothing, and it would make the grid wider. */
  [part~="header"]:last-child > [part="resizer"] { inset-inline-end: 0; justify-content: flex-end; }
  [part="resizer"]::after {
    width: 2px;
    height: 50%;
    background-color: var(--cuttle-border-control);
    content: "";
    opacity: 0;
  }
  @media (hover: hover) { [part~="header"]:hover > [part="resizer"]::after { opacity: 1; } }
  @media (hover: none) { [part="resizer"] { inset-inline-end: -16px; width: 24px; } [part="resizer"]::after { opacity: 1; } }
  [data-resizing] > [part="resizer"]::after, [part="resizer"]:hover::after { height: 100%; background-color: var(--cuttle-color-primary-text); opacity: 1; }
  /* The column that the reader moves is over the others, and has a little of the color of the theme. */
  .cell:is([part~="header-moving"], [part~="cell-moving"]) {
    background-color: inherit;
    background-image: linear-gradient(${mix("var(--cuttle-color-primary)", "8%")}, ${mix("var(--cuttle-color-primary)", "8%")});
    cursor: grabbing;
  }
  /* Its shadow only shows outside it, over the columns beside it. */
  [part="moving-frame"] {
    position: absolute;
    z-index: 3;
    top: 0;
    outline: 1px solid var(--cuttle-color-border);
    box-shadow: var(--cuttle-shadow-4);
    pointer-events: none;
  }
  [part="moving-frame"][hidden] { display: none; }
  [part~="header-moving"] > [part="resizer"] { display: none; }
  [part="drop-line"] {
    position: absolute;
    z-index: 3;
    inset-block: 0;
    width: 2px;
    margin-left: -1px;
    background-color: var(--cuttle-color-primary-text);
    pointer-events: none;
  }
  [part="drop-line"][hidden] { display: none; }
  ${popupBase}
  [part="popup"] { width: 280px; max-width: calc(100vw - 16px); }
  .cell {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    min-width: 0;
    padding-inline: var(--cuttle-grid-cell-padding, var(--_pad));
    overflow: hidden;
  }
  .cell:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [data-numeric] { justify-content: flex-end; font-variant-numeric: tabular-nums; }
  [data-sortable] { cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; }
  [data-choosable] { cursor: pointer; }
  [data-choose] { justify-content: center; padding-inline: 0; cursor: pointer; }
  .choice { display: inline-flex; flex: none; align-items: center; justify-content: center; outline: none; }
  [part="checkbox"] {
    box-sizing: border-box;
    width: var(--_box);
    height: var(--_box);
    border: var(--_box-line) solid var(--cuttle-border-control);
    border-radius: var(--_box-radius);
  }
  .choice:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  [part="mark"] { display: none; width: 100%; height: 100%; stroke-width: 3; }
  :is([aria-checked="true"], [aria-checked="mixed"]) > [part="mark"] { display: block; }
  [part="checkbox"]:is([aria-checked="true"], [aria-checked="mixed"]) {
    border-color: var(--cuttle-color-primary);
    background-color: var(--cuttle-color-primary);
    color: var(--cuttle-color-on-primary);
  }
  .choice[aria-disabled="true"] { opacity: 0.5; }
  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cell ::slotted(*) { min-width: 0; }
  [part="empty"] {
    position: absolute;
    inset: var(--cuttle-grid-header-height, var(--_head)) 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: ${space(16)};
    color: var(--cuttle-color-on-surface-muted);
    text-align: center;
    pointer-events: none;
  }
  [part="empty"] ::slotted(*) { pointer-events: auto; }
  [part="skeleton"] { width: 60%; }
  [part="error"] {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    align-items: center;
    column-gap: ${space(12)};
    padding: ${space(8)} var(--_pad);
    border-top: var(--_line);
    color: var(--cuttle-color-danger-text);
    font-size: 0.875rem;
    line-height: 1.4;
  }
  [part="error-text"] { min-width: 0; overflow-wrap: anywhere; }
  [part="retry"] {
    min-height: 24px;
    margin: 0;
    padding: 0 ${space(4)};
    border: 0;
    border-radius: var(--cuttle-radius-control);
    background: none;
    color: var(--cuttle-color-primary-text);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="retry"]:focus-visible { outline: var(--cuttle-focus-width) solid var(--cuttle-focus); outline-offset: calc(-1 * var(--cuttle-focus-width)); }
  @media (hover: hover) { [part="retry"]:hover { text-decoration-thickness: 2px; } }
  .probe { position: absolute; width: 0; height: var(--cuttle-grid-row-height, var(--_row)); visibility: hidden; }
  .edge { position: absolute; outline: none; }
`;

/** Windows high contrast mode, after the theme. */
export const dataGridForcedColors = `
  ${popupForcedColors}
  [part="retry"] { color: ButtonText; }
  [part="base"] { --_line: 1px solid CanvasText; }
  .cell:focus-visible, .choice:focus-visible { outline-color: Highlight; }
  [part~="row"][aria-selected="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  [part="resizer"]::after { background-color: ButtonText; }
  [part="moving-frame"] { outline: 2px solid Highlight; }
  [part="drop-line"] { background-color: Highlight; }
  [part~="row"][aria-selected="true"] { --_tint: Highlight; }
  /* A cell that stays in view has a background of its own under it. */
  [part~="row"] > .cell { box-shadow: inset 0 0 0 100vmax var(--_tint); }
  [aria-selected="true"] > .cell > * { color: HighlightText; }
  [aria-selected="true"] .cell:focus-visible { outline-color: HighlightText; }
  [part="checkbox"] { border-color: ButtonText; }
  [part="checkbox"]:is([aria-checked="true"], [aria-checked="mixed"]) {
    forced-color-adjust: none;
    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
  }
  [aria-selected="true"] [part="checkbox"] { border-color: HighlightText; }
  [aria-selected="true"] .choice:focus-visible { outline-color: HighlightText; }
  [part="checkbox"][aria-disabled="true"] { border-color: GrayText; }
  .choice[aria-disabled="true"] { opacity: 1; }
`;
