/** The list and the app bar of iOS 26, and what looks like their parts: navigation, table, grid and tree. */
import { ink, space, strong } from "../../internal/css.js";
import { floatingPlayer } from "../player.js";
import { ribbonCard, ribbonCss, ribbonGroupCss, ribbonItem as item } from "../ribbon.js";
import { skinnyBar } from "../skinny.js";
import { floating, skinnyToolbar } from "../toolbar.js";
import { SAFE } from "../../internal/safe-area.js";
import { WIDE } from "../../internal/tab-bar/wide.js";
import { fadeUnderBar, glass, glassButtons, solidGlass } from "./glass.js";
import { surface } from "./popups.js";
import { dataTreeItemCss } from "../tree-more.js";
import { treePagerCss } from "../tree-pager.js";

const text = "font-size: var(--cuttle-font-size-md); line-height: 1.375rem;";
const small = "font-size: var(--cuttle-font-size-sm); line-height: 1.25rem;";
const STRONG = "font-weight: var(--cuttle-font-weight-strong);";
const HOVER = ink("calc(3% * var(--cuttle-color-tint-scale))");
const DISABLED = ink("30%");
/** What is chosen, with a color that its text can be read on. */
const CHOSEN =
  "background-color: var(--cuttle-color-primary-soft); color: var(--cuttle-color-on-primary-soft);";
/** Behind the current tab: solid, so that its blue text can be read on any page. */
const TAB = ink("11%", "var(--cuttle-color-surface-raised)");
/** The names of the columns of a table. */
const HEADERS = `color: var(--cuttle-color-on-surface-muted); font-size: 0.8125rem; ${STRONG}`;

/** For the list: one white group on the gray page. */
export const list = `
  [part="base"] { overflow: clip; border-radius: var(--cuttle-radius-container); background-color: var(--cuttle-color-surface-raised); }
`;
/** For a row of it. The line above it starts at the text, and a link has an arrow. */
export const listItem = `
  [part="base"] { overflow: clip; padding-inline-end: ${space(16)}; ${text} }
  [part="action"] { gap: ${space(16)}; min-height: 52px; padding: ${space(14)} 0 ${space(14)} ${space(16)}; }
  [part="text"]::before {
    position: absolute;
    top: 0;
    width: 100vw;
    height: 1px;
    background-color: var(--cuttle-color-border);
    content: "";
  }
  /* In a row to swipe it is always the first one, so that says it. */
  :host(:first-of-type) [part="text"]::before { height: var(--_row-line, 0px); }
  [part="description"] { display: block; font-size: var(--cuttle-font-size-sm); line-height: 1.25rem; }
  ::slotted(svg) { width: 26px; height: 26px; }
  ::slotted([slot="end"]) { margin-inline-start: ${space(8)}; }
  [part="base"]:has(> a)::after {
    flex: none;
    box-sizing: border-box;
    width: 9px;
    height: 9px;
    margin-inline-start: ${space(8)};
    border-block-start: 2px solid var(--cuttle-border-control);
    border-inline-end: 2px solid var(--cuttle-border-control);
    content: "";
    rotate: 45deg;
  }
  [part="base"]:has(> a):dir(rtl)::after { rotate: -45deg; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${HOVER}; } }
  [data-usable]:has(> [part="action"]:active) { background-color: ${ink("14%")}; }
  [data-selected] { ${CHOSEN} }
  [data-disabled] :is([part="action"], [part="description"]) { color: ${ink("30%")}; }
`;

/** For the app bar: only its buttons are glass, and its title is in the middle. */
export const appBar = `
  [part="base"] { isolation: isolate; gap: ${space(8)}; min-height: 60px; padding: ${space(8)} ${space(16)}; ${text} }
  [data-intent="neutral"] { background: none; }
  [data-intent="neutral"]::after { ${fadeUnderBar} }
  ${glassButtons}
  [part="title"] { font-weight: var(--cuttle-font-weight-strong); }
  [part="content"], [part="end"] { gap: ${space(8)}; }
  [part="base"]:not([data-has-content]) slot[name="start"] { display: flex; flex: 1 1 0; align-items: center; gap: ${space(8)}; }
  [part="base"]:not([data-has-content]) [part="title"] { flex: 0 1 auto; }
  ${strong('[part="base"]:not([data-has-content]) [part="end"]')} { display: flex; flex: 1 1 0; justify-content: flex-end; }
  ${skinnyBar}
`;
/** For the toolbar: a capsule of glass, as the tools of an app on an iPad. The buttons have none. */
export const toolbar = `
  ${floating({ away: 12, round: 28 })}
  [part="base"] { --_pad: ${space(6)}; --_ends: ${space(6)}; gap: ${space(4)}; ${glass("75%")} }
  ${solidGlass('[part="base"]')}
  ${skinnyToolbar}
`;
/** For the player: a card of glass, as the one of Music while something plays. Its slider is of iOS. */
export const player = `
  [part="base"] { --_thumb: 28px; --_tall: 18px; ${glass("75%")} font-size: 0.9375rem; line-height: 1.25rem; }
  ${solidGlass('[part="base"]')}
  [part="track"] { background-color: ${ink("calc(12% * var(--cuttle-color-tint-scale))")}; }
  [part="fill"] { background-color: var(--cuttle-color-primary); }
  [part="thumb"] { border: 1px solid var(--cuttle-border-control); background-color: white; box-shadow: var(--cuttle-shadow-2); }
  ${floatingPlayer({ away: 12, round: 28 })}
  [data-size="small"] { --_thumb: 20px; --_tall: 14px; }
  @container (max-width: 400px) { [part="line"] { --_thumb: 20px; --_tall: 14px; } }
`;

/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { ${small} }`;
/** For a step of it. */
export const breadcrumbItem = `
  [part="base"] { min-height: 32px; padding: 0 ${space(4)}; border-radius: 8px; }
  a[part="base"]:not([data-current]) { color: var(--cuttle-color-primary-text); }
  @media (hover: hover) { a[part="base"]:not([data-current]):hover { background-color: ${HOVER}; } }
  [data-current] { color: var(--cuttle-color-on-surface); ${STRONG} }
  [part="separator"] svg { width: 16px; height: 16px; }
`;
/** For the pagination. */
export const pagination = `
  [part="base"] { --_size: 44px; gap: ${space(4)}; ${text} }
  [data-size="small"] { --_size: 32px; ${small} }
  [data-size="large"] { --_size: 52px; }
  [part~="page"], [part="gap"] { padding: 0 ${space(8)}; border-radius: 99px; }
  @media (hover: hover) { [part~="page"]:not(:disabled):hover { background-color: ${ink("calc(6% * var(--cuttle-color-tint-scale))")}; } }
  [aria-current] { color: var(--cuttle-on-intent); ${STRONG} }
  ${strong("[aria-current]")} { background-color: var(--cuttle-intent); }
  [part~="page"]:disabled { color: ${DISABLED}; }
`;
/** For the navigation: the sidebar of an iPad. */
export const nav = `[part="base"] { padding: ${space(8)}; }`;
/** For a page in it. */
export const navItem = `
  [part="base"] { border-radius: 99px; ${text} }
  [part="action"] { gap: ${space(12)}; min-height: 44px; padding: ${space(11)} ${space(14)}; }
  ::slotted(svg) { width: 24px; height: 24px; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(12)}; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${HOVER}; } }
  [data-usable]:has(> [part="action"]:active) { background-color: ${ink("14%")}; }
  ${strong("[data-current]")} { ${CHOSEN} }
  [data-current] { ${STRONG} }
  [data-disabled] [part="action"] { color: ${DISABLED}; }
`;
/** For pages that belong together. */
export const navGroup = `
  div[part="label"] { padding: ${space(16)} ${space(14)} ${space(6)}; color: var(--cuttle-color-on-surface-muted); ${small} ${STRONG} }
  button[part="label"] { gap: ${space(12)}; min-height: 44px; padding: ${space(11)} ${space(14)}; border-radius: 99px; ${text} }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${HOVER}; } }
  button[part="label"]:active { background-color: ${ink("14%")}; }
  ::slotted(svg) { width: 24px; height: 24px; }
  [part="arrow"] { width: 20px; height: 20px; color: var(--cuttle-color-primary-text); rotate: -90deg; }
  [part="arrow"]:dir(rtl) { rotate: 90deg; }
  [data-open] [part="arrow"] { rotate: 0deg; }
  [data-collapsible] [part="items"] { padding-inline-start: ${space(24)}; }
`;
/** For the tab bar: a piece of glass that floats above the page, which fades out at the edge under it. */
export const tabBar = `
  [part="base"] { padding: 0 calc(20px + ${SAFE.inline}) max(${SAFE.bottom} - 12px, 12px); pointer-events: none; }
  [part="base"]::before {
    position: absolute;
    z-index: -1;
    inset: auto 0 0;
    height: calc(${SAFE.bottom} + 30px);
    background-image: linear-gradient(transparent, var(--cuttle-color-surface) 80%);
    content: "";
  }
  [part="list"] { padding: ${space(4)}; border-radius: 99px; pointer-events: auto; ${glass("75%")} }
  ${solidGlass('[part="list"]')}
  [part="indicator"] {
    inset-block: ${space(4)};
    border-radius: 99px;
    background-color: ${TAB};
    transition: translate 350ms cubic-bezier(0.32, 0.72, 0, 1), width 350ms cubic-bezier(0.32, 0.72, 0, 1);
  }
  @media (prefers-reduced-motion: reduce) { [part="indicator"] { transition: none; } }
`;
/** For a tab of it. Those that are not current are not gray, because they are on glass. */
export const tabBarItem = `
  [part="base"] { --_icon: 28px; min-height: 54px; border-radius: 99px; font-size: 0.6875rem; ${STRONG} line-height: 0.875rem; }
  @media (hover: hover) { [data-usable]:not([data-current]):hover [part="effects"] { background-color: ${HOVER}; } }
  [data-current] { color: ${ink("14%", "var(--cuttle-color-primary-text)")}; }
  [data-disabled] [part="action"] { color: ${DISABLED}; }
  ${WIDE} { [part="action"] { column-gap: ${space(6)}; padding: 0 ${space(20)}; font-size: 0.8125rem; line-height: 1.125rem; } }
`;
/** For the table: a white group, with smaller corners, because its rows can be low. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table) { overflow: clip; border-radius: 16px; background-color: var(--cuttle-color-surface-raised); }
  :where(cuttle-table)::part(base) { border-radius: inherit; }
  /* The line around it follows the corners, and covers the straight one of the cells. */
  :where(cuttle-table[borders="all"]) { border: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table[borders="all"])::part(base) { max-width: none; margin: -1px; outline-offset: calc(-1px - var(--cuttle-focus-width)); }
  :where(cuttle-table table) { ${small} }
  :where(cuttle-table :is(th, td)) { height: 48px; padding: 0 ${space(16)}; border-bottom: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table th) { ${HEADERS} }
  :where(cuttle-table thead th) { height: 44px; }
  :where(cuttle-table tbody tr:last-child > *) { border-bottom: 0; }
  :where(cuttle-table[size="small"] :is(th, td)) { height: 36px; }
  :where(cuttle-table[size="large"] :is(th, td)) { height: 60px; }
  :where(cuttle-table caption) { padding: ${space(8)} ${space(16)} ${space(12)}; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${HOVER}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${ink("calc(4% * var(--cuttle-color-tint-scale))")}; } }
  :where(cuttle-table tr[aria-selected="true"]) { ${CHOSEN} }
`;
/** For the header of a column in the data grid. */
export const gridHeader = `
  [part="filter"] { border-radius: 50%; }
  @media (hover: hover) { [part="filter"]:hover { background-color: ${ink("8%")}; } }
`;
/** For the data grid, which has the look of its table. */
export const dataGrid = `
  ${surface}
  [part="popup"] { padding: ${space(16)}; }
  [part="base"] {
    --_box: 22px;
    --_box-radius: 50%;
    --_row: 48px;
    --_head: 44px;
    --_pad: ${space(16)};
    border-radius: 16px;
    background-color: var(--cuttle-color-surface-raised);
    ${small}
  }
  [part="header-row"] { ${HEADERS} }
  [data-size="small"] { --_row: 36px; --_head: 36px; }
  [data-size="large"] { --_row: 60px; }
  /* No stronger than those of a hovered and a chosen row, which come after it. */
  :where([data-striped]) [part~="row"][data-odd] { --_tint: ${HOVER}; }
  @media (hover: hover) { [part~="row"]:hover { --_tint: ${ink("calc(4% * var(--cuttle-color-tint-scale))")}; } }
  [part~="row"][aria-selected="true"] { --_tint: var(--cuttle-color-primary-soft); color: var(--cuttle-color-on-primary-soft); }
`;
/** For the tree. */
export const tree = "";
/** For a row of it. */
export const treeItem = `
  :host { --_indent: ${space(24)}; --_start: ${space(8)}; }
  [part="base"] { --_box: 22px; --_box-radius: 50%; }
  [part="checkbox"] { margin-inline: ${space(4)} ${space(12)}; }
  [part="row"] { min-height: 44px; padding-block: ${space(8)}; padding-inline-end: ${space(12)}; border-radius: 14px; ${text} }
  [data-size="small"] { --_box: 18px; }
  [data-size="small"] > [part="row"] { min-height: 32px; padding-block: ${space(4)}; ${small} }
  [part="arrow"] { color: var(--cuttle-color-primary-text); }
  ::slotted(svg[slot="start"]) { width: 24px; height: 24px; margin-inline-end: ${space(8)}; }
  @media (hover: hover) { [part="base"]:not([data-disabled]) > [part="row"]:hover { background-color: ${HOVER}; } }
  ${strong('[data-selected] > [part="row"]')} { ${CHOSEN} }
  [data-disabled] > [part="row"] > [part="text"] { color: ${DISABLED}; }
`;
/** For a row of a data tree. */
export const dataTreeItem = dataTreeItemCss(treeItem, { radius: "99px" });
/** For the pager of a data tree. */
export const treePager = treePagerCss(treeItem, { hover: HOVER, radius: "99px" });
/** For the ribbon. It has no original on the web. */
export const ribbon = ribbonCss({
  tab: 26,
  row: 42,
  more: ribbonCard(
    `margin: ${space(4)} ${space(8)} ${space(8)}; border-radius: 22px; background: var(--cuttle-color-surface-raised); box-shadow: var(--cuttle-shadow-2);`,
  ),
});
/** For what one tab of it shows. */
export const ribbonTab = "";
/** For a group of commands. */
export const ribbonGroup = ribbonGroupCss(12);
/** For a command. */
export const ribbonItem = item;
