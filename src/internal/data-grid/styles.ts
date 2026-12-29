/** The styles of a data grid that are the same in every theme. */
import { space } from "../css.js";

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
  [part="row"] { position: absolute; height: var(--_row); }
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
  .probe { position: absolute; width: 0; height: var(--_row); visibility: hidden; }
  .edge { position: absolute; outline: none; }
`;

/** Windows high contrast mode, after the theme. */
export const dataGridForcedColors = `
  [part="base"] { --_line: 1px solid CanvasText; }
  .cell:focus-visible { outline-color: Highlight; }
`;
