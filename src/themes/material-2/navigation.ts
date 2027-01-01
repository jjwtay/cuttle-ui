/** From `ListItemButton.js`, `Breadcrumbs.js`, `PaginationItem.js`, `AppBar.js` and `TableCell.js`. */
import { ink, mix, space, strong, tint } from "../../internal/css.js";
import { attachedPlayer } from "../player.js";
import { ribbonCss, ribbonGroupCss, ribbonItem as item } from "../ribbon.js";
import { skinnyBar } from "../skinny.js";
import { skinnyToolbar } from "../toolbar.js";
import { WIDE } from "../../internal/tab-bar/wide.js";
import { paper } from "./popups.js";
import { rippleCss } from "./ripple-css.js";
import { dataTreeItemCss } from "../tree-more.js";
import { treePagerCss } from "../tree-pager.js";

const PRIMARY = "var(--cuttle-color-primary-text)";
const HOVER = tint("var(--cuttle-color-on-surface)", 4);
const text = "font-size: 1rem; line-height: 1.5; letter-spacing: 0.00938em;";
const row = `
  [part="base"] { ${text} }
  [part="action"] { gap: ${space(16)}; padding: ${space(8)} ${space(16)}; }
  [part="text"] { margin: ${space(4)} 0; }
  ::slotted(svg[slot="start"]) { color: var(--cuttle-color-on-surface-muted); }
  ::slotted([slot="end"]) { margin-inline-end: ${space(16)}; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${HOVER}; } }
  [part="action"]:focus-visible { background-color: ${ink("12%")}; }
  [data-disabled] [part="action"] { opacity: 0.38; }
  :is([data-selected], [data-current]) { background-color: ${mix(PRIMARY, "8%")}; }
  @media (hover: hover) { [data-usable]:is([data-selected], [data-current]):hover { background-color: ${mix(PRIMARY, "12%")}; } }
  ${rippleCss}
`;

/** For the list. */
export const list = `[part="base"] { padding: ${space(8)} 0; }`;
/** For a row of it. */
export const listItem = `
  ${row}
  [part="description"] { display: block; font-size: 0.875rem; line-height: 1.43; letter-spacing: 0.01071em; }
`;
/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { ${text} }`;
/** For a step of it. */
export const breadcrumbItem = `
  @media (hover: hover) { a[part="base"]:hover { text-decoration: underline; } }
  [data-current] { color: var(--cuttle-color-on-surface); }
  [part="separator"] { margin: 0 ${space(8)}; }
  [part="separator"] svg { display: none; }
  .sign::before { content: "/"; }
`;
/** For the pagination. */
export const pagination = `
  [part="base"] { --_size: 32px; font-size: 0.875rem; line-height: 1.43; letter-spacing: 0.01071em; }
  [data-size="small"] { --_size: 26px; }
  [data-size="large"] { --_size: 40px; font-size: 0.9375rem; }
  [part~="page"], [part="gap"] { margin: 0 3px; padding: 0 ${space(6)}; border-radius: 99px; }
  [data-size="small"] > * { margin: 0 1px; padding: 0 ${space(4)}; }
  @media (hover: hover) { [part~="page"]:not(:disabled):hover { background-color: ${HOVER}; } }
  [part~="page"]:focus-visible { background-color: ${ink("12%")}; }
  [aria-current] { color: var(--cuttle-on-intent); }
  ${strong("[aria-current]")} { background-color: var(--cuttle-intent); }
  [part~="page"]:disabled { opacity: 0.38; }
`;
/** For the app bar. */
export const appBar = `
  [part="base"] {
    gap: ${space(8)};
    min-height: 56px;
    padding: 0 ${space(16)};
    background-color: ${mix("white", "9%", "var(--cuttle-color-surface)")};
    box-shadow: var(--cuttle-shadow-2);
    ${text}
  }
  @media (min-width: 600px) { [part="base"] { min-height: 64px; padding: 0 ${space(24)}; } }
  [part="title"] { margin-inline-end: ${space(16)}; font-size: 1.25rem; font-weight: 500; line-height: 1.6; letter-spacing: 0.0075em; }
  [part="content"], [part="end"] { gap: ${space(8)}; }
  ${skinnyBar}
`;
/** For the toolbar: the dense one at the top, 48px, on a `Paper`. */
export const toolbar = `
  :host { position: relative; z-index: 1; }
  [part="base"] {
    --_pad: ${space(4)};
    --_ends: ${space(8)};
    gap: ${space(4)};
    background-color: ${mix("white", "5%", "var(--cuttle-color-surface)")};
    box-shadow: var(--cuttle-shadow-1);
  }
  ${skinnyToolbar}
`;
/** For the player. The framework has none: the bar of its toolbar, with its slider in it. */
export const player = `
  [part="base"] { background-color: ${mix("white", "5%", "var(--cuttle-color-surface)")}; box-shadow: var(--cuttle-shadow-3); ${text} font-size: 0.875rem; }
  [part="track"] { background-color: ${mix(PRIMARY, "38%", "var(--cuttle-color-surface)")}; }
  [part="thumb"] { box-shadow: var(--cuttle-shadow-1); }
  ${attachedPlayer("0 solid")}
  [part="base"] { --_edge: 0px; }
`;
/** For the navigation. */
export const nav = `[part="base"] { padding: ${space(8)} 0; }`;
/** For a page in it. */
export const navItem = `
  ${row}
`;
/** For pages that belong together. */
export const navGroup = `
  div[part="label"] {
    gap: ${space(16)};
    min-height: 48px;
    padding: 0 ${space(16)};
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.875rem;
    font-weight: 500;
  }
  button[part="label"] { gap: ${space(16)}; padding: ${space(12)} ${space(16)}; ${text} }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${HOVER}; } }
  [data-collapsible] [part="items"] { padding-inline-start: ${space(16)}; }
`;
/** For the tab bar: `BottomNavigation.js`, on a `Paper` as in its example that stays in view. */
export const tabBar = `
  [part="base"] { background-color: ${mix("white", "9%", "var(--cuttle-color-surface)")}; box-shadow: var(--cuttle-shadow-2); }
  [part="list"] { justify-content: center; }
`;
/** For a tab of it. Their texts always show, and not only that of the current one. */
export const tabBarItem = `
  :host { max-width: 168px; }
  [part="base"] { --_icon: 24px; min-height: 56px; color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; line-height: 1.5; transition: color 250ms var(--cuttle-easing); }
  [part="action"] { padding: ${space(4)}; }
  [part="text"] { transition: font-size 200ms ease 100ms; }
  [part="action"]:focus-visible { background-color: ${ink("12%")}; }
  [data-current] { color: ${PRIMARY}; }
  [data-current] [part="text"] { font-size: 0.875rem; }
  [data-disabled] [part="action"] { opacity: 0.38; }
  ${WIDE} { [part="action"] { column-gap: ${space(8)}; padding: 0 ${space(24)}; } }
  @media (prefers-reduced-motion: reduce) { [part="base"], [part="text"] { transition: none; } }
  ${rippleCss}
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { font-size: 0.875rem; line-height: 1.43; letter-spacing: 0.01071em; }
  :where(cuttle-table :is(th, td)) { padding: ${space(16)}; border-bottom: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table[size="small"] :is(th, td)) { padding: ${space(6)} ${space(16)}; }
  :where(cuttle-table[size="large"] :is(th, td)) { padding: ${space(20)} ${space(16)}; }
  :where(cuttle-table th) { font-weight: 500; line-height: 1.5rem; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("4%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${ink("6%")}; } }
  :where(cuttle-table tr[aria-selected="true"]) { background-color: ${mix(PRIMARY, "10%")}; }
`;

/** For the header of a column in it. */
export const gridHeader = `
  @media (hover: hover) { [part="filter"]:hover { background-color: ${HOVER}; } }
`;
/** For the data grid, from `@mui/x-data-grid` 9.20.0: its heights, times 0.7 and 1.3. */
export const dataGrid = `
  ${paper}
  [part="popup"] { padding: ${space(16)}; }
  [part="base"] { --_box-line: 2px; --_row: 52px; --_head: 56px; --_pad: ${space(10)}; border-radius: var(--cuttle-radius-control); font-size: 0.875rem; line-height: 1.43; letter-spacing: 0.01071em; }
  [data-size="small"] { --_row: 36px; --_head: 39px; }
  [data-size="large"] { --_row: 67px; --_head: 72px; }
  [part~="header"] { font-weight: 500; }
  /* No stronger than those of a hovered and a chosen row, which come after it. */
  :where([data-striped]) [part~="row"][data-odd] { --_tint: ${ink("4%")}; }
  @media (hover: hover) { [part~="row"]:hover { --_tint: ${HOVER}; } }
  [part~="row"][aria-selected="true"] { --_tint: ${mix(PRIMARY, "8%")}; }
`;

/** For the tree. */
export const tree = "";
/** For a row of it, from `TreeItem.js` of `@mui/x-tree-view` 9.20.0. */
export const treeItem = `
  :host { --_indent: ${space(12)}; --_start: ${space(4)}; --_box-line: 2px; }
  [part="row"] { gap: ${space(4)}; padding-block: ${space(4)}; padding-inline-end: ${space(8)}; border-radius: var(--cuttle-radius-control); ${text} }
  [data-size="small"] > [part="row"] { padding-block: 0; font-size: 0.875rem; line-height: 1.43; }
  [part="checkbox"] { margin-inline: 3px ${space(4)}; }
  ::slotted(svg[slot="start"]) { margin-inline-end: ${space(4)}; color: var(--cuttle-color-on-surface-muted); }
  @media (hover: hover) { [part="row"]:hover { background-color: ${HOVER}; } }
  :host(:focus-visible) [part="row"] { background-color: ${ink("12%")}; }
  :is([data-selected], [data-checked]) > [part="row"] { background-color: ${mix(PRIMARY, "8%")}; }
  @media (hover: hover) { :is([data-selected], [data-checked]) > [part="row"]:hover { background-color: ${mix(PRIMARY, "12%")}; } }
  :host(:focus-visible) :is([data-selected], [data-checked]) > [part="row"] { background-color: ${mix(PRIMARY, "20%")}; }
  [data-disabled] > [part="row"] { background-color: transparent; }
  [data-disabled] > [part="row"] > [part="text"] { opacity: 0.38; }
  ${rippleCss}
`;
/** For a row of a data tree. */
export const dataTreeItem = dataTreeItemCss(treeItem, { radius: "99px" });
/** For the pager of a data tree. */
export const treePager = treePagerCss(treeItem, { hover: HOVER });
/** For the ribbon. It has no original on the web. */
export const ribbon = ribbonCss({
  tab: 34,
  more: `[part="base"] { box-shadow: var(--cuttle-shadow-2); } [part="commands"] { border-bottom: 0; }`,
});
/** For what one tab of it shows. */
export const ribbonTab = "";
/** For a group of commands. */
export const ribbonGroup = ribbonGroupCss();
/** For a command. */
export const ribbonItem = item;
