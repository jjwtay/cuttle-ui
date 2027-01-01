/** From `item.tsx`, `breadcrumb.tsx`, `pagination.tsx`, `sidebar.tsx` and `table.tsx`. */
import { ink, space, tint } from "../../internal/css.js";
import { attachedPlayer } from "../player.js";
import { ribbonCss, ribbonGroupCss, ribbonItem as item } from "../ribbon.js";
import { skinnyBar } from "../skinny.js";
import { innerLine, skinnyToolbar } from "../toolbar.js";
import { WIDE } from "../../internal/tab-bar/wide.js";
import { surface } from "./popups.js";
import { dataTreeItemCss } from "../tree-more.js";
import { treePagerCss } from "../tree-pager.js";

const ACCENT = tint("var(--cuttle-color-on-surface)", 4);
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.25rem;";

/** For the list. */
export const list = "";
/** For a row of it. */
export const listItem = `
  [part="base"] { border-radius: 8px; ${text} }
  [part="action"] { gap: ${space(10)}; padding: ${space(12)} ${space(16)}; }
  [part="text"] { font-weight: var(--cuttle-font-weight-strong); }
  [part="description"] { display: block; margin-top: ${space(4)}; font-weight: 400; }
  ::slotted(svg) { width: 16px; height: 16px; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(16)}; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${ACCENT}; } }
  [data-selected] { background-color: ${ink("7%")}; }
  [data-disabled] [part="action"] { opacity: 0.5; }
`;
/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { gap: ${space(10)}; ${text} }`;
/** For a step of it. */
export const breadcrumbItem = `
  :host { gap: ${space(10)}; }
  @media (hover: hover) { a[part="base"]:hover { color: var(--cuttle-color-on-surface); } }
  [data-current] { color: var(--cuttle-color-on-surface); }
  [part="separator"] svg { width: 14px; height: 14px; }
`;
/** For the pagination. The current page is an outline button, and not in the color of the intent. */
export const pagination = `
  [part="base"] { --_size: 36px; gap: ${space(4)}; font-weight: var(--cuttle-font-weight-strong); ${text} }
  [data-size="small"] { --_size: 32px; }
  [data-size="large"] { --_size: 40px; }
  [part~="page"], [part="gap"] { padding: 0 ${space(6)}; border: 1px solid transparent; border-radius: 8px; }
  .icon { width: 16px; height: 16px; }
  @media (hover: hover) { [part~="page"]:not(:disabled):hover { background-color: ${ACCENT}; } }
  [aria-current] { border-color: var(--cuttle-color-border); background-color: var(--cuttle-color-field-fill); color: var(--cuttle-intent-text); box-shadow: var(--cuttle-shadow-1); }
  [part~="page"]:disabled { opacity: 0.5; }
`;
/** For the app bar, which is the header of its examples. */
export const appBar = `
  [part="base"] { gap: ${space(8)}; min-height: 56px; padding: 0 ${space(16)}; border-bottom: 1px solid var(--cuttle-color-border); ${text} }
  [part="title"] { margin-inline-end: ${space(8)}; font-size: 1rem; font-weight: var(--cuttle-font-weight-strong); }
  [part="content"], [part="end"] { gap: ${space(4)}; }
  ${skinnyBar}
`;
/** For the toolbar: the sidebar while it only shows icons, 48px. */
export const toolbar = `
  [part="base"] { --_pad: ${space(6)}; --_ends: ${space(8)}; gap: ${space(4)}; }
  ${skinnyToolbar}
  ${innerLine("1px solid var(--cuttle-color-border)")}
`;
/** For the player. The framework has none: its slider, in a bar with its line. */
export const player = `
  [part="base"] { --_track: 6px; ${text} }
  [part="track"] { background-color: ${ink("10%", "var(--cuttle-color-surface)")}; }
  [part="thumb"] { border: 1px solid var(--cuttle-color-primary-text); background-color: white; box-shadow: var(--cuttle-shadow-2); }
  ${attachedPlayer("1px solid var(--cuttle-color-border)")}
`;
/** For the navigation: the sidebar. */
export const nav = `[part="base"] { padding: ${space(8)}; }`;
/** For a page in it. */
export const navItem = `
  :host(:not(:first-child)) { margin-top: ${space(4)}; }
  [part="base"] { border-radius: 8px; ${text} }
  [part="action"] { gap: ${space(8)}; padding: ${space(8)}; }
  ::slotted(svg) { width: 16px; height: 16px; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(8)}; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${ACCENT}; } }
  [data-current] { background-color: ${ink("7%")}; font-weight: var(--cuttle-font-weight-strong); }
  [data-disabled] [part="action"] { opacity: 0.5; }
`;
/** For pages that belong together. */
export const navGroup = `
  :host(:not(:first-child)) { margin-top: ${space(4)}; }
  div[part="label"] { gap: ${space(8)}; height: 32px; padding: 0 ${space(8)}; color: ${ink("70%")}; font-size: 0.75rem; font-weight: var(--cuttle-font-weight-strong); }
  button[part="label"] { gap: ${space(8)}; padding: ${space(8)}; border-radius: 8px; ${text} }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${ACCENT}; } }
  ::slotted(svg), [part="arrow"] { width: 16px; height: 16px; }
  [data-collapsible] [part="items"] { margin-inline-start: ${space(15)}; padding-inline-start: ${space(10)}; border-inline-start: 1px solid var(--cuttle-color-border); }
`;
/** For the tab bar. It has none, so it is made of the sidebar. */
export const tabBar = `
  [part="base"] { border-top: 1px solid var(--cuttle-color-border); background-color: var(--cuttle-color-surface); }
  [part="list"] { gap: ${space(4)}; padding: ${space(4)} ${space(8)}; }
`;
/** For a tab of it. */
export const tabBarItem = `
  [part="base"] { --_icon: 20px; min-height: 52px; border-radius: 8px; color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; font-weight: var(--cuttle-font-weight-strong); line-height: 1rem; }
  [part="action"] { row-gap: ${space(4)}; padding: ${space(4)} 0; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${ACCENT}; } }
  [data-current] { background-color: ${ink("7%")}; color: var(--cuttle-color-on-surface); }
  [data-disabled] [part="action"] { opacity: 0.5; }
  ${WIDE} {
    [part="base"] { min-height: 48px; }
    [part="action"] { column-gap: ${space(8)}; padding: 0 ${space(16)}; font-size: 0.875rem; line-height: 1.25rem; }
  }
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { ${text} }
  :where(cuttle-table :is(th, td)) { padding: ${space(8)}; }
  :where(cuttle-table th) { height: 40px; padding-block: 0; font-weight: var(--cuttle-font-weight-strong); }
  :where(cuttle-table[size="small"] :is(th, td)) { height: auto; padding-block: ${space(4)}; }
  :where(cuttle-table[size="large"] :is(th, td)) { padding-block: ${space(12)}; }
  :where(cuttle-table tr) { border-bottom: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table tbody tr:last-child) { border-bottom: 0; }
  :where(cuttle-table caption) { padding-top: ${space(16)}; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("3%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${ink("4%")}; } }
  :where(cuttle-table tr[aria-selected="true"]) { background-color: ${ink("8%")}; }
`;

/** For the header of a column in it. */
export const gridHeader = `
  @media (hover: hover) { [part="filter"]:hover { background-color: ${ACCENT}; } }
`;
/** For the data grid, from the border around its data table, and `table.tsx`. */
export const dataGrid = `
  ${surface}
  [part="popup"] { padding: ${space(16)}; }
  [part="base"] { --_box: 16px; --_box-radius: 4px; --_row: 37px; --_head: 40px; --_pad: ${space(8)}; border-radius: 8px; ${text} }
  [data-size="small"] { --_row: 32px; --_head: 32px; }
  [data-size="large"] { --_row: 45px; --_head: 48px; }
  [part~="header"] { font-weight: var(--cuttle-font-weight-strong); }
  /* No stronger than those of a hovered and a chosen row, which come after it. */
  :where([data-striped]) [part~="row"][data-odd] { --_tint: ${ink("3%")}; }
  @media (hover: hover) { [part~="row"]:hover { --_tint: ${ink("4%")}; } }
  [part~="row"][aria-selected="true"] { --_tint: ${ink("8%")}; }
`;

/** For the tree. */
export const tree = "";
/** For a row of it: the small ghost buttons of the file tree in its documentation. */
export const treeItem = `
  :host { --_indent: ${space(16)}; --_start: ${space(4)}; --_box-radius: 4px; }
  [part="base"] { --_box: 16px; }
  [part="checkbox"] { margin-inline-end: ${space(4)}; }
  [part="row"] { gap: ${space(4)}; min-height: 32px; padding-block: ${space(4)}; padding-inline-end: ${space(12)}; border-radius: 8px; font-weight: var(--cuttle-font-weight-strong); ${text} }
  [data-size="small"] > [part="row"] { min-height: 24px; padding-block: 0; font-size: 0.75rem; }
  [part="arrow"] { padding: 4px; }
  ::slotted(svg[slot="start"]) { width: 16px; height: 16px; margin-inline-end: ${space(4)}; }
  @media (hover: hover) { [part="base"]:not([data-disabled]) > [part="row"]:hover { background-color: ${ACCENT}; } }
  [data-selected] > [part="row"] { background-color: ${ink("7%")}; }
  [data-disabled] > [part="row"] > [part="text"] { opacity: 0.5; }
`;
/** For a row of a data tree. */
export const dataTreeItem = dataTreeItemCss(treeItem);
/** For the pager of a data tree. */
export const treePager = treePagerCss(treeItem, { hover: ACCENT, disabled: 0.5 });
/** For the ribbon. It has no original on the web. */
export const ribbon = ribbonCss({ tab: 26, row: 42 });
/** For what one tab of it shows. */
export const ribbonTab = "";
/** For a group of commands. */
export const ribbonGroup = ribbonGroupCss();
/** For a command. */
export const ribbonItem = item;
