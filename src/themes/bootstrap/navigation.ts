/** From `list-group`, `breadcrumb`, `pagination`, `navbar`, `nav-pills` and `table`. */
import { ink, mix, space, strong } from "../../internal/css.js";
import { attachedPlayer } from "../player.js";
import { ribbonCss, ribbonGroupCss, ribbonItem as item } from "../ribbon.js";
import { skinnyBar } from "../skinny.js";
import { innerLine, skinnyToolbar } from "../toolbar.js";
import { WIDE } from "../../internal/tab-bar/wide.js";
import { surface } from "./popups.js";
import { dataTreeItemCss } from "../tree-more.js";
import { treePagerCss } from "../tree-pager.js";

const LINE = "var(--cuttle-border-width) solid var(--cuttle-color-border)";
const LINK = "var(--cuttle-color-primary-text)";
const HOVER = ink("4%");
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.5;";
const chosen = `
    background-color: var(--cuttle-color-primary);
    color: var(--cuttle-color-on-primary);`;

/** For the list. */
export const list = `[part="base"] { overflow: hidden; border: ${LINE}; border-radius: var(--cuttle-radius-control); }`;
/** For a row of it. */
export const listItem = `
  [part="base"] { ${text} }
  :host(:not(:last-child)) [part="base"] { border-bottom: var(--_row-line, ${LINE}); }
  [part="action"] { gap: ${space(12)}; padding: ${space(8)} ${space(16)}; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(16)}; }
  [part="description"] { display: block; font-size: 0.875em; }
  @media (hover: hover) { [data-usable]:not([data-selected]):hover { background-color: ${HOVER}; } }
  [data-selected] { ${chosen} }
  [data-selected] [part="description"] { color: inherit; }
  [data-selected] [part="action"]:focus-visible { outline-color: currentColor; }
  [data-disabled] [part="action"] { opacity: 0.5; }
`;
/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { ${text} }`;
/** For a step of it. */
export const breadcrumbItem = `
  a[part="base"]:not([data-current]) { color: ${LINK}; text-decoration: underline; }
  [part="separator"] { margin: 0 ${space(8)}; }
  [part="separator"] svg { display: none; }
  .sign::before { content: "/"; }
`;
/** For the pagination. */
export const pagination = `
  [part="base"] { --_size: 38px; font-size: 1rem; line-height: 1.5; }
  [data-size="small"] { --_size: 31px; font-size: 0.875rem; }
  [data-size="large"] { --_size: 48px; font-size: 1.25rem; }
  [part~="page"], [part="gap"] {
    margin-inline-start: -1px;
    padding: 0 0.7em;
    border: ${LINE};
    background-color: var(--cuttle-color-surface);
    color: var(--cuttle-intent-text);
  }
  [part="gap"], [part~="page"]:disabled { color: var(--cuttle-color-on-surface-muted); }
  [part~="page"]:disabled { background-color: ${ink("6%", "var(--cuttle-color-surface)")}; }
  [part~="previous"] { margin-inline-start: 0; border-start-start-radius: 6px; border-end-start-radius: 6px; }
  [part~="next"] { border-start-end-radius: 6px; border-end-end-radius: 6px; }
  @media (hover: hover) { [part~="page"]:not(:disabled, [aria-current]):hover { background-color: ${ink("5%", "var(--cuttle-color-surface)")}; } }
  [aria-current] { z-index: 1; border-color: var(--cuttle-intent); }
  ${strong("[aria-current]")} { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
`;
/** For the app bar: `navbar` with `bg-body-tertiary`. */
export const appBar = `
  [part="base"] { gap: ${space(8)}; min-height: 56px; padding: ${space(8)} ${space(12)}; background-color: ${ink("3%", "var(--cuttle-color-surface)")}; ${text} }
  [part="title"] { margin-inline-end: ${space(16)}; font-size: 1.25rem; }
  [part="content"], [part="end"] { gap: ${space(8)}; }
  ${skinnyBar}
`;
/** For the toolbar. The framework has none, so it is made from the navbar. */
export const toolbar = `
  [part="base"] {
    --_pad: ${space(8)};
    --_ends: ${space(8)};
    --_bar-decoration: none;
    gap: ${space(4)};
    background-color: ${ink("3%", "var(--cuttle-color-surface)")};
  }
  ${skinnyToolbar}
  ${innerLine(LINE)}
`;
/** For the player. The framework has none: its navbar, with its range and the bar of its progress. */
export const player = `
  [part="base"] { --_track: 6px; background-color: ${ink("3%", "var(--cuttle-color-surface)")}; font-size: 0.875rem; }
  [part="bar"] { --_bar-decoration: none; }
  [part="track"] { background-color: ${ink("10%", "var(--cuttle-color-surface)")}; }
  :is([part="fill"], [part="thumb"]) { background-color: var(--cuttle-color-primary); }
  ${attachedPlayer(LINE)}
`;
/** For the navigation: `nav-pills` that lie under each other. */
export const nav = "";
/** For a page in it. */
export const navItem = `
  [part="base"] { border-radius: 6px; color: ${LINK}; ${text} }
  [part="action"] { gap: ${space(12)}; padding: ${space(8)} ${space(16)}; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(16)}; }
  @media (hover: hover) { [data-usable]:not([data-current]):hover { background-color: ${HOVER}; } }
  [data-current] { ${chosen} }
  [data-current] [part="action"]:focus-visible { outline-color: currentColor; }
  [data-disabled] [part="action"] { opacity: 0.5; }
`;
/** For pages that belong together. */
export const navGroup = `
  div[part="label"] { gap: ${space(12)}; padding: ${space(8)} ${space(16)}; color: var(--cuttle-color-on-surface-muted); font-size: 0.875rem; font-weight: 500; }
  button[part="label"] { gap: ${space(12)}; padding: ${space(8)} ${space(16)}; border-radius: 6px; color: ${LINK}; ${text} }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${HOVER}; } }
  [data-collapsible] [part="items"] { padding-inline-start: ${space(16)}; }
`;
/** For the tab bar. Bootstrap has none, so it is made of `navbar` and `nav`. */
export const tabBar = `[part="base"] { border-top: ${LINE}; background-color: ${ink("3%", "var(--cuttle-color-surface)")}; }`;
/** For a tab of it. */
export const tabBarItem = `
  [part="base"] { --_icon: 24px; min-height: 60px; color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; line-height: 1.5; transition: color 150ms ease-in-out; }
  [part="action"] { padding: ${space(4)}; }
  @media (hover: hover) { [data-usable]:not([data-current]):hover { color: var(--cuttle-color-on-surface); } }
  [data-current] { color: ${LINK}; font-weight: 700; }
  [data-disabled] [part="action"] { opacity: 0.5; }
  ${WIDE} { [part="action"] { column-gap: ${space(8)}; padding: 0 ${space(24)}; font-size: 0.875rem; } }
  @media (prefers-reduced-motion: reduce) { [part="base"] { transition: none; } }
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { ${text} }
  :where(cuttle-table :is(th, td)) { padding: ${space(8)}; border-bottom: ${LINE}; vertical-align: top; }
  :where(cuttle-table th) { font-weight: 700; }
  :where(cuttle-table[size="small"] :is(th, td)) { padding: ${space(4)}; }
  :where(cuttle-table[size="large"] :is(th, td)) { padding: ${space(12)}; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("5%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${ink("7.5%")}; } }
  :where(cuttle-table tr[aria-selected="true"]) { background-color: ${mix("var(--cuttle-color-primary-text)", "14%")}; }
`;

/** For the header of a column in it. */
export const gridHeader = `
  @media (hover: hover) { [part="filter"]:hover { background-color: ${HOVER}; } }
`;
/** For the data grid. Bootstrap has none, so it is made of its table. */
export const dataGrid = `
  ${surface}
  [part="popup"] { padding: ${space(16)}; }
  [part="base"] { --_box: 16px; --_box-radius: 0.25em; --_row: 41px; --_head: 41px; --_pad: ${space(8)}; --_line: ${LINE}; ${text} }
  [data-size="small"] { --_row: 33px; --_head: 33px; --_pad: ${space(4)}; }
  [data-size="large"] { --_row: 49px; --_head: 49px; --_pad: ${space(12)}; }
  [part~="header"] { font-weight: 700; }
  /* No stronger than those of a hovered and a chosen row, which come after it. */
  :where([data-striped]) [part~="row"][data-odd] { --_tint: ${ink("5%")}; }
  @media (hover: hover) { [part~="row"]:hover { --_tint: ${ink("7.5%")}; } }
  [part~="row"][aria-selected="true"] { --_tint: ${mix("var(--cuttle-color-primary-text)", "14%")}; }
`;

/** For the tree. */
export const tree = "";
/** For a row of it. Bootstrap has none, so it is made of `list-group` and `nav-pills`. */
export const treeItem = `
  :host { --_indent: ${space(24)}; --_start: ${space(4)}; --_box-radius: 0.25em; }
  [part="checkbox"] { margin-inline-end: ${space(4)}; }
  [part="row"] { gap: ${space(4)}; padding-block: ${space(6)}; padding-inline-end: ${space(12)}; border-radius: 6px; ${text} }
  [data-size="small"] > [part="row"] { padding-block: ${space(4)}; font-size: 0.875rem; }
  ::slotted(svg[slot="start"]) { margin-inline-end: ${space(4)}; }
  @media (hover: hover) { [part="base"]:not([data-selected], [data-disabled]) > [part="row"]:hover { background-color: ${HOVER}; } }
  [data-selected] > [part="row"] { ${chosen} }
  :host(:focus-visible) [data-selected] > [part="row"] { outline-color: currentColor; }
  [data-disabled] > [part="row"] > [part="text"] { opacity: 0.5; }
`;
/** For a row of a data tree. */
export const dataTreeItem = dataTreeItemCss(treeItem);
/** For the pager of a data tree. */
export const treePager = treePagerCss(treeItem, { hover: HOVER, disabled: 0.5 });
/** For the ribbon. It has no original on the web. */
export const ribbon = ribbonCss({
  tab: 34,
  more: `[part="base"] { background: ${ink("3%", "var(--cuttle-color-surface)")}; } [part="commands"] { border-top: 0; }`,
});
/** For what one tab of it shows. */
export const ribbonTab = "";
/** For a group of commands. */
export const ribbonGroup = ribbonGroupCss();
/** For a command. */
export const ribbonItem = item;
