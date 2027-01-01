/** From the styles of its list, breadcrumb, nav and table. The pagination and the app bar are ours. */
import { ink, mix, space, strong } from "../../internal/css.js";
import { attachedPlayer } from "../player.js";
import { ribbonCard, ribbonCss, ribbonGroupCss, ribbonItem as item } from "../ribbon.js";
import { skinnyBar } from "../skinny.js";
import { innerLine, skinnyToolbar } from "../toolbar.js";
import { WIDE } from "../../internal/tab-bar/wide.js";
import { surface } from "./popups.js";
import { dataTreeItemCss } from "../tree-more.js";
import { treePagerCss } from "../tree-pager.js";

const HOVER = "var(--cuttle-color-neutral-hover)";
const STRONG = "font-weight: var(--cuttle-font-weight-strong);";
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.25rem;";

/** For the list. */
export const list = "";
/** For a row of it. */
export const listItem = `
  [part="base"] { border-radius: var(--cuttle-radius-control); ${text} }
  [part="action"] { gap: ${space(8)}; min-height: 32px; padding: ${space(6)} ${space(8)}; }
  [part="description"] { display: block; font-size: 0.75rem; line-height: 1rem; }
  ::slotted(svg) { width: 20px; height: 20px; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(8)}; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${HOVER}; } }
  [data-selected] { background-color: ${ink("8%")}; }
  [data-disabled] :is([part="action"], [part="description"]) { color: ${ink("30%")}; }
`;
/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { ${text} }`;
/** For a step of it. */
export const breadcrumbItem = `
  [part="base"] { height: 32px; padding: 0 ${space(6)}; border-radius: var(--cuttle-radius-control); }
  @media (hover: hover) { a[part="base"]:not([data-current]):hover { background-color: ${HOVER}; color: var(--cuttle-color-on-surface); } }
  [data-current] { color: var(--cuttle-color-on-surface); ${STRONG} }
  [part="separator"] svg { width: 16px; height: 16px; }
`;
/** For the pagination. */
export const pagination = `
  [part="base"] { --_size: 32px; gap: ${space(4)}; ${text} }
  [data-size="small"] { --_size: 24px; font-size: 0.75rem; }
  [data-size="large"] { --_size: 40px; font-size: 1rem; }
  [part~="page"], [part="gap"] { padding: 0 ${space(6)}; border-radius: var(--cuttle-radius-control); }
  @media (hover: hover) { [part~="page"]:not(:disabled):hover { background-color: ${HOVER}; } }
  [aria-current] { color: var(--cuttle-on-intent); ${STRONG}; }
  ${strong("[aria-current]")} { background-color: var(--cuttle-intent); }
  [part~="page"]:disabled { color: ${ink("30%")}; }
`;
/** For the app bar. */
export const appBar = `
  [part="base"] { gap: ${space(8)}; min-height: 48px; padding: 0 ${space(16)}; box-shadow: var(--cuttle-shadow-1); ${text} }
  [part="title"] { margin-inline-end: ${space(12)}; font-size: 1rem; line-height: 1.375rem; ${STRONG} }
  [part="content"], [part="end"] { gap: ${space(4)}; }
  ${skinnyBar}
`;
/** For the toolbar, from `useToolbarStyles.styles.raw.js` and `useToolbarDividerStyles.styles.raw.js`. */
export const toolbar = `
  [part="base"] { --_pad: ${space(8)}; --_ends: ${space(8)}; }
  ::slotted(cuttle-divider) { margin-block: ${space(4)}; }
  :is([data-side="top"], [data-side="bottom"]) { --_pad: ${space(4)}; }
  :is([data-side="top"], [data-side="bottom"]) ::slotted(cuttle-divider) { margin: 0 ${space(12)}; }
  [data-size="small"]:is([data-side="top"], [data-side="bottom"]) ::slotted(cuttle-divider) { margin: 0 ${space(4)}; }
  ${skinnyToolbar}
  ${innerLine("1px solid var(--cuttle-color-border)")}
`;
/** For the player. The framework has none: its toolbar, with its slider in it. */
export const player = `
  [part="base"] { --_ring: 3px; ${text} }
  [part="track"] { background-color: var(--cuttle-border-control); }
  [part="thumb"] { border: 1px solid var(--cuttle-border-control); box-shadow: inset 0 0 0 var(--_ring) var(--cuttle-color-surface); }
  ${attachedPlayer("1px solid var(--cuttle-color-border)")}
  [data-size="small"] { --_ring: 2px; }
  [part="loading"]::part(track) { stroke: ${mix("currentColor", "35%")}; }
`;
/** For the navigation. */
export const nav = `[part="base"] { padding: ${space(4)} ${space(8)}; }`;
/** For a page in it. A line shows the current one. */
export const navItem = `
  [part="base"] { border-radius: var(--cuttle-radius-control); ${text} }
  [part="action"] { gap: ${space(12)}; min-height: 40px; padding: ${space(10)} ${space(8)} ${space(10)} ${space(10)}; }
  ::slotted(svg) { width: 20px; height: 20px; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(8)}; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${HOVER}; } }
  [data-current] { ${STRONG} }
  [data-current]::before {
    position: absolute;
    inset-block: 10px;
    inset-inline-start: 0;
    width: 4px;
    border-radius: 99px;
    background-color: var(--cuttle-color-primary-text);
    content: "";
  }
  [data-disabled] [part="action"] { color: ${ink("30%")}; }
`;
/** For pages that belong together. */
export const navGroup = `
  div[part="label"] { gap: ${space(12)}; padding: ${space(12)} ${space(10)} ${space(8)}; font-size: 0.75rem; line-height: 1rem; ${STRONG} }
  button[part="label"] { gap: ${space(12)}; min-height: 40px; padding: ${space(10)} ${space(8)} ${space(10)} ${space(10)}; border-radius: var(--cuttle-radius-control); ${text} }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${HOVER}; } }
  ::slotted(svg), [part="arrow"] { width: 20px; height: 20px; }
  [data-collapsible] [part="items"] { padding-inline-start: ${space(32)}; }
`;
/** For the tab bar. Its library for the web has none, so it is made of its tabs. */
export const tabBar = `
  [part="base"] { border-top: 1px solid var(--cuttle-color-border); background-color: var(--cuttle-color-surface); }
  [part="indicator"] {
    top: auto;
    height: 3px;
    background-color: var(--cuttle-color-primary-text);
    clip-path: inset(0 calc(50% - 20px) round 99px);
    transition: translate 300ms cubic-bezier(0, 0, 0, 1), width 300ms cubic-bezier(0, 0, 0, 1);
  }
  @media (prefers-reduced-motion: reduce) { [part="indicator"] { transition: none; } }
`;
/** For a tab of it. */
export const tabBarItem = `
  [part="base"] { --_icon: 24px; min-height: 56px; border-radius: var(--cuttle-radius-control); color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; line-height: 1rem; }
  [part="action"] { row-gap: 2px; padding: ${space(4)} 0; }
  @media (hover: hover) { [data-usable]:hover { color: var(--cuttle-color-on-surface); } }
  [data-current] { color: var(--cuttle-color-on-surface); ${STRONG} }
  [data-current] [part="icon"] { color: var(--cuttle-color-primary-text); }
  [data-disabled] [part="action"] { color: ${ink("30%")}; }
  ${WIDE} { [part="action"] { column-gap: ${space(6)}; padding: 0 ${space(16)}; font-size: 0.875rem; line-height: 1.25rem; } }
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { ${text} }
  :where(cuttle-table :is(th, td)) { height: 44px; padding: 0 ${space(8)}; border-bottom: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table th) { font-weight: 400; }
  :where(cuttle-table thead th) { height: 33px; }
  :where(cuttle-table[size="small"] :is(th, td)) { height: 34px; }
  :where(cuttle-table[size="large"] :is(th, td)) { height: 56px; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("3%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${HOVER}; } }
  :where(cuttle-table tr[aria-selected="true"]) { background-color: var(--cuttle-color-primary-soft); color: var(--cuttle-color-on-primary-soft); }
`;

/** For the header of a column in it. */
export const gridHeader = `
  @media (hover: hover) { [part="filter"]:hover { background-color: ${HOVER}; } }
`;
/** For the data grid, which has the look of its table. */
export const dataGrid = `
  ${surface}
  [part="popup"] { padding: ${space(16)}; }
  [part="base"] { --_box: 16px; --_row: 44px; --_head: 33px; --_pad: ${space(8)}; ${text} }
  [data-size="small"] { --_row: 34px; }
  [data-size="large"] { --_row: 56px; --_head: 44px; }
  /* No stronger than those of a hovered and a chosen row, which come after it. */
  :where([data-striped]) [part~="row"][data-odd] { --_tint: ${ink("3%")}; }
  @media (hover: hover) { [part~="row"]:hover { --_tint: ${HOVER}; } }
  [part~="row"][aria-selected="true"] { --_tint: var(--cuttle-color-primary-soft); color: var(--cuttle-color-on-primary-soft); }
`;

/** For the tree. */
export const tree = "";
/** For a row of it, from the styles of `@fluentui/react-tree` 9.17.2. */
export const treeItem = `
  :host { --_indent: ${space(24)}; --_start: 0px; }
  [part="base"] { --_box: 16px; }
  [part="checkbox"] { margin-inline: ${space(4)} ${space(8)}; }
  [data-indeterminate] > [part="row"] > [part="checkbox"] { border-color: var(--cuttle-color-primary-text); background-color: transparent; color: var(--cuttle-color-primary-text); }
  [part="row"] { min-height: 32px; padding-inline-end: ${space(8)}; border-radius: var(--cuttle-radius-control); ${text} }
  [data-size="small"] { --_indent: ${space(12)}; }
  [data-size="small"] > [part="row"] { min-height: 24px; font-size: 0.75rem; line-height: 1rem; }
  [part="arrow"] { padding: 5px; }
  ::slotted(svg[slot="start"]) { width: 20px; height: 20px; margin-inline-end: ${space(4)}; }
  @media (hover: hover) { [part="base"]:not([data-disabled]) > [part="row"]:hover { background-color: ${HOVER}; } }
  [data-selected] > [part="row"] { background-color: ${ink("8%")}; }
  [data-disabled] > [part="row"] > [part="text"] { color: ${ink("30%")}; }
`;
/** For a row of a data tree. */
export const dataTreeItem = dataTreeItemCss(treeItem, { hover: "8%" });
/** For the pager of a data tree. */
export const treePager = treePagerCss(treeItem, { hover: HOVER });
/** For the ribbon. It has no original on the web. */
export const ribbon = ribbonCss({
  tab: 34,
  more: `[part="base"] { background: ${ink("5%", "var(--cuttle-color-surface)")}; } ${ribbonCard(
    `margin: 0 ${space(8)} ${space(8)}; border-radius: 8px; box-shadow: var(--cuttle-shadow-2);`,
  )}`,
});
/** For what one tab of it shows. */
export const ribbonTab = "";
/** For a group of commands. */
export const ribbonGroup = ribbonGroupCss();
/** For a command. */
export const ribbonItem = item;
