/** The styles of a data grid that are the same in every theme. */
import { space } from "../css.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";

/**
 * A theme sets `--_row` and `--_head`, the heights, `--_pad`, the room beside a text, and `--_line`
 * for the lines. Without a height from the page the grid has one of its own, because it only draws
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
  .view { position: relative; display: flex; flex: 1 1 auto; flex-direction: column; min-height: 0; }
  /* Until they have loaded, they only keep their place. */
  [part="toolbar"]:not(:defined), [part="pages"]:not(:defined) { display: block; }
  [part="toolbar"], [part="pages"] { flex: none; box-sizing: border-box; min-height: 48px; padding: ${space(8)} var(--_pad); }
  [part="toolbar"] { border-bottom: var(--_line); }
  [part="toolbar"][hidden] { display: none; }
  [part="pages"] { border-top: var(--_line); font-size: 0.875rem; }
  [part="grid"] { flex: 1 1 auto; min-height: 0; overflow: auto; outline: none; }
  .body { position: relative; }
  .head { position: sticky; z-index: 2; top: 0; }
  .head, .body { min-width: var(--_width); }
  [part="header-row"], [part="row"] {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: var(--_columns);
    width: 100%;
    border-bottom: var(--_line);
  }
  [part="header-row"] { height: var(--_head); background-color: var(--cuttle-color-surface); }
  [part="row"] { --_tint: transparent; position: absolute; height: var(--_row); background-color: var(--_tint); }
  [part="header"] { position: relative; }
  /* Opaque, with the same tint as the row, so that nothing shows through. */
  [data-pinning] [data-pinned] {
    position: sticky;
    z-index: 1;
    background: linear-gradient(var(--_tint, transparent) 0 0) var(--cuttle-color-surface);
  }
  [data-pinning] [data-pinned="start"][data-last] { border-inline-end: var(--_line); }
  [data-pinning] [data-pinned="end"][data-last] { border-inline-start: var(--_line); }
  [part="resizer"] {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    width: 10px;
    cursor: col-resize;
    touch-action: none;
    user-select: none;
  }
  [part="resizer"]::after {
    width: 2px;
    height: 50%;
    background-color: var(--cuttle-border-control);
    content: "";
    opacity: 0;
  }
  [data-resizing] > [part="resizer"]::after { height: 100%; background-color: var(--cuttle-color-primary-text); opacity: 1; }
  @media (hover: hover) { [part="header"]:hover > [part="resizer"]::after { opacity: 1; } }
  @media (hover: none) { [part="resizer"] { width: 24px; } [part="resizer"]::after { opacity: 1; } }
  [part="filter"] {
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--cuttle-radius-control);
    background: none;
    color: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="filter"]:focus-visible { outline: var(--cuttle-focus-width) solid var(--cuttle-focus); outline-offset: calc(-1 * var(--cuttle-focus-width)); }
  [part="filter-icon"] { width: 16px; height: 16px; }
  [data-filtered] > [part="filter"] { color: var(--cuttle-color-primary-text); }
  [data-filtered] [part="filter-icon"] { fill: currentColor; }
  /* It takes no room until it is needed. A touch screen always shows it. */
  @media (hover: hover) {
    [part="header"]:not(:hover, :focus-within, [data-filtered], [data-filtering]) > [part="filter"] { width: 0; overflow: hidden; opacity: 0; }
  }
  [data-numeric] > [part="filter"] { order: -2; }
  ${popupBase}
  [part="popup"] { width: 280px; max-width: calc(100vw - 16px); }
  .cell {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    min-width: 0;
    padding-inline: var(--_pad);
    overflow: hidden;
  }
  .cell:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [data-numeric] { justify-content: flex-end; font-variant-numeric: tabular-nums; }
  [part="header"] { gap: ${space(4)}; }
  [data-sortable] { cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; }
  [data-choosable] { cursor: pointer; }
  [part="sort-icon"] { width: 18px; height: 18px; opacity: 0; transition: rotate var(--cuttle-duration-fast) var(--cuttle-easing); }
  [aria-sort="ascending"] > [part="sort-icon"], [aria-sort="descending"] > [part="sort-icon"] { opacity: 1; }
  [aria-sort="descending"] > [part="sort-icon"] { rotate: 180deg; }
  @media (hover: hover) { [data-sortable][aria-sort="none"]:hover > [part="sort-icon"] { opacity: 0.6; } }
  [data-numeric] > [part="sort-icon"] { order: -1; }
  [part="sort-number"] { font-size: 0.75em; }
  [data-choose] { justify-content: center; padding-inline: 0; cursor: pointer; }
  [part="checkbox"] {
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--_box);
    height: var(--_box);
    border: var(--_box-line) solid var(--cuttle-border-control);
    border-radius: var(--_box-radius);
    outline: none;
  }
  [part="checkbox"]:focus-visible {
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
  [part="checkbox"][aria-disabled="true"] { opacity: 0.5; }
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
    inset: var(--_head) 0 0;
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
  .probe { position: absolute; width: 0; height: var(--_row); visibility: hidden; }
  .edge { position: absolute; outline: none; }
  @media (prefers-reduced-motion: reduce) { [part="sort-icon"] { transition: none; } }
`;

/** Windows high contrast mode, after the theme. */
export const dataGridForcedColors = `
  ${popupForcedColors}
  [part="filter"], [part="retry"] { color: ButtonText; }
  [data-filtered] > [part="filter"] { color: Highlight; }
  [part="base"] { --_line: 1px solid CanvasText; }
  .cell:focus-visible, [part="checkbox"]:focus-visible { outline-color: Highlight; }
  [part="row"][aria-selected="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  [part="resizer"]::after { background-color: ButtonText; }
  [data-pinning] [aria-selected="true"] > [data-pinned] { background: Highlight; }
  [aria-selected="true"] .cell:focus-visible { outline-color: HighlightText; }
  [part="checkbox"] { border-color: ButtonText; }
  [part="checkbox"]:is([aria-checked="true"], [aria-checked="mixed"]) {
    forced-color-adjust: none;
    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
  }
  [aria-selected="true"] [part="checkbox"] { border-color: HighlightText; }
  [aria-selected="true"] [part="checkbox"]:focus-visible { outline-color: HighlightText; }
  [part="checkbox"][aria-disabled="true"] { border-color: GrayText; opacity: 1; }
`;
