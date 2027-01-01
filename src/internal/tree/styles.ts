/** The styles of a tree and of a row in it that are the same in every theme. */
import { space } from "../css.js";

/** The tree around the rows. They count their levels from it. */
export const treeBase = `:host { position: relative; display: block; } [part="base"] { --_level: 0; box-sizing: border-box; }`;

/**
 * Each level lies `--_indent` further from the edge. A theme sets that, and `--_start`, the room
 * before the arrow. The two names for the level are needed because a variable cannot count itself.
 */
export const treeItemBase = `
  :host { --_here: var(--_level, 0); --_indent: 24px; --_start: 4px; --_box-line: 1px; --_box-radius: 2px; display: block; outline: none; }
  :host([hidden]) { display: none; }
  [part="base"] { color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
  [part="row"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    padding-inline-start: calc(var(--_start) + var(--_here) * var(--_indent));
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [data-disabled] > [part="row"] { cursor: default; }
  :host(:focus-visible) [part="row"] {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [part="arrow"] {
    box-sizing: border-box;
    width: 24px;
    height: 24px;
    padding: 3px;
    border-radius: var(--cuttle-radius-control);
    cursor: pointer;
    transition: rotate var(--cuttle-duration-fast) var(--cuttle-easing);
  }
  [part="arrow"]:dir(rtl) { rotate: 180deg; }
  [data-open] > [part="row"] [part="arrow"] { rotate: 90deg; }
  [part="base"]:not([data-parent]) > [part="row"] [part="arrow"] { visibility: hidden; }
  [part="loading"] {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    cursor: pointer;
  }
  [data-selected] > [part="row"] > [part="loading"]::part(indicator) { stroke: currentColor; }
  [part="error"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: ${space(12)};
    padding-block: ${space(4)};
    padding-inline: calc(var(--_start) + var(--_here) * var(--_indent) + 24px + ${space(4)}) ${space(8)};
    color: var(--cuttle-color-danger-text);
    font-size: 0.875em;
    line-height: 1.4;
  }
  [part="error-text"] { min-width: 0; overflow-wrap: anywhere; }
  [part="retry"] {
    min-height: 24px;
    margin-inline: calc(-1 * ${space(4)});
    padding: 0 ${space(4)};
    border: 0;
    border-radius: var(--cuttle-radius-control);
    background: none;
    color: var(--cuttle-color-primary-text);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  @media (hover: hover) { [part="retry"]:hover { text-decoration-thickness: 2px; } }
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
  }
  [part="base"] { --_box: 18px; }
  [data-size="small"] { --_box: 16px; }
  [part="mark"] { width: 100%; height: 100%; stroke-width: 3; }
  [part="mark"] > span { display: none; width: 100%; height: 100%; }
  [data-checked] > [part="row"] .check, [data-indeterminate] > [part="row"] .dash { display: block; }
  :is([data-checked], [data-indeterminate]) > [part="row"] > [part="checkbox"] {
    border-color: var(--cuttle-color-primary);
    background-color: var(--cuttle-color-primary);
    color: var(--cuttle-color-on-primary);
  }
  [data-disabled] > [part="row"] > [part="checkbox"] { opacity: 0.5; }
  [part="text"] { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
  [part="effects"] { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  [data-disabled] > [part="row"] > [part="effects"] { display: none; }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; }
  ::slotted(svg[slot="start"]) { width: 1.25em; height: 1.25em; }
  [part="items"] { --_level: calc(var(--_here) + 1); position: relative; }
  [part="items"][hidden] { display: none; }
  [part="guide"] {
    position: absolute;
    z-index: 1;
    inset-block: 0;
    inset-inline-start: calc(var(--_start) + var(--_here) * var(--_indent) + 12px);
    display: none;
    border-inline-start: 1px solid var(--cuttle-color-border);
    pointer-events: none;
  }
  [data-guides] > [part="items"] > [part="guide"] { display: block; }
  @media (prefers-reduced-motion: reduce) { [part="arrow"] { transition: none; } }
`;

/** Windows high contrast mode, after the theme. */
export const treeItemForcedColors = `
  [data-selected] > [part="row"] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  :host(:focus-visible) [data-selected] > [part="row"] { outline-color: HighlightText; }
  [data-disabled] > [part="row"] :is([part="text"], ::slotted(*)) { color: GrayText; opacity: 1; }
  :is([data-checked], [data-indeterminate]) > [part="row"] > [part="checkbox"] {
    forced-color-adjust: none;
    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
  }
  [data-disabled] > [part="row"] > [part="checkbox"] { border-color: GrayText; opacity: 1; }
  [part="effects"] { display: none; }
`;
