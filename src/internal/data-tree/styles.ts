/** The styles of a data tree that the regular tree does not have. */
import { mix, space } from "../css.js";
import { treeBase } from "../tree/styles.js";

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
`;

/** A form is in line with the rows that could be there. */
export const dataTreeItemBase = `
  :host { --_around: var(--_pagers, 0); }
  /* Still to come, so it cannot be pressed. */
  :host([aria-hidden]) { pointer-events: none; }
  [part="row"] { scroll-margin-block-end: calc(var(--_around) * var(--_pager, 0px)); }
  [data-paged] > [part="items"] { --_pagers: calc(var(--_around) + 1); }
  [part="skeleton"] { width: 60%; }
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
  [data-found] > [part="row"] { outline: 2px solid Highlight; outline-offset: -2px; }
`;

/** It stays at the bottom for as long as its rows are in view. That of an outer row is under it. */
export const pagerBase = `
  :host {
    position: sticky;
    z-index: 2;
    bottom: calc((var(--_pagers, 1) - 1) * var(--_pager, 0px));
    background-color: var(--cuttle-color-surface);
  }
  [part="row"] { gap: 2px; cursor: default; }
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
  button:enabled { cursor: pointer; }
  [part="previous"], [part="next"] { padding: 0; }
  [part="previous"] > .icon, [part="next"] > .icon { width: 16px; height: 16px; }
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
