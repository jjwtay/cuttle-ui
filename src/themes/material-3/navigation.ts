/** From the tokens of `list`, `navigation-drawer`, `top-app-bar` and others. The rest is made of those. */
import { ink, mix, space, strong } from "../../internal/css.js";
import { floatingPlayer } from "../player.js";
import { ribbonCard, ribbonCss, ribbonGroupCss, ribbonItem as item } from "../ribbon.js";
import { skinnyBar } from "../skinny.js";
import { floating, skinnyToolbar } from "../toolbar.js";
import { WIDE } from "../../internal/tab-bar/wide.js";
import { MENU, surface } from "./popups.js";
import { rippleCss } from "./ripple-css.js";
import { dataTreeItemCss } from "../tree-more.js";
import { treePagerCss } from "../tree-pager.js";

const LOW = mix("var(--cuttle-color-surface-raised)", "40%", "var(--cuttle-color-surface)");
const body = "font-size: 0.875rem; line-height: 1.25rem; letter-spacing: 0;";
const large = "font-size: 1rem; line-height: 1.5rem; letter-spacing: 0;";
const chosen = `
    background-color: var(--cuttle-color-secondary-soft);
    color: var(--cuttle-color-on-secondary-soft);`;
const states = `
  @media (hover: hover) { [data-usable]:hover [part="effects"] { background-color: ${mix("currentColor", "8%")}; } }
  [data-disabled] [part="action"] { opacity: 0.38; }
  ${rippleCss}
`;

/** For the list. */
export const list = `[part="base"] { padding: ${space(8)} 0; }`;
/** For a row of it. */
export const listItem = `
  [part="base"] { min-height: 56px; ${large} }
  [data-has-description] { min-height: 72px; }
  [part="action"] { gap: ${space(16)}; padding: ${space(8)} ${space(16)}; }
  ::slotted(svg[slot="start"]) { color: var(--cuttle-color-on-surface-muted); }
  ::slotted([slot="end"]) { margin-inline-end: ${space(16)}; color: var(--cuttle-color-on-surface-muted); font-size: 0.6875rem; }
  [part="description"] { display: block; ${body} }
  [data-selected] { ${chosen} }
  [data-selected] [part="description"] { color: inherit; }
  ${states}
`;
/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { gap: ${space(4)}; ${body} }`;
/** For a step of it. */
export const breadcrumbItem = `
  :host { gap: ${space(4)}; }
  [part="base"] { padding: ${space(6)} ${space(8)}; border-radius: 8px; font-weight: 500; }
  @media (hover: hover) { a[part="base"]:hover { background-color: ${ink("8%")}; } }
  [data-current] { color: var(--cuttle-color-on-surface); }
`;
/** For the pagination. */
export const pagination = `
  [part="base"] { --_size: 40px; gap: ${space(4)}; ${body} font-weight: 500; }
  [data-size="small"] { --_size: 32px; }
  [data-size="large"] { --_size: 48px; font-size: 1rem; }
  [part~="page"], [part="gap"] { padding: 0 ${space(6)}; border-radius: 99px; }
  @media (hover: hover) { [part~="page"]:not(:disabled):hover { background-color: ${ink("8%")}; } }
  [aria-current] { color: var(--cuttle-on-intent); }
  ${strong("[aria-current]")} { background-color: var(--cuttle-intent); }
  [part~="page"]:disabled { opacity: 0.38; }
`;
/** For the app bar. */
export const appBar = `
  [part="base"] { gap: ${space(8)}; min-height: 64px; padding: 0 ${space(16)}; ${body} }
  [part="title"] { margin-inline-end: ${space(16)}; font-size: 1.375rem; line-height: 1.75rem; letter-spacing: 0; }
  [part="content"], [part="end"] { gap: ${space(4)}; }
  :host([sticky]) [data-intent="neutral"] { background-color: ${LOW}; }
  ${skinnyBar}
`;
/** For the toolbar: the floating one, from `md-comp-toolbar-floating`. */
export const toolbar = `
  ${floating({ away: 16, round: 32 })}
  [part="base"] {
    --_pad: ${space(12)};
    --_ends: ${space(8)};
    gap: ${space(4)};
    background-color: ${MENU};
    box-shadow: var(--cuttle-shadow-3);
  }
  ${skinnyToolbar}
`;
/** For the player. The framework has none: a card as its floating toolbar, with its slider in it. */
export const player = `
  [part="base"] { background-color: ${MENU}; box-shadow: var(--cuttle-shadow-2); ${body} }
  [part="track"] { background-color: ${mix("var(--cuttle-color-primary-text)", "24%", "var(--cuttle-color-surface)")}; }
  ${floatingPlayer({ away: 12, round: 28 })}
`;
/** For the navigation. */
export const nav = `[part="base"] { padding: ${space(12)}; }`;
/** For a page in it. */
export const navItem = `
  [part="base"] { min-height: 56px; border-radius: 99px; color: var(--cuttle-color-on-surface-muted); ${body} font-weight: 500; }
  [part="action"] { gap: ${space(12)}; padding: ${space(8)} ${space(16)}; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(16)}; }
  [data-current] { ${chosen} }
  ${states}
`;
/** For pages that belong together. */
export const navGroup = `
  [part="label"] { gap: ${space(12)}; min-height: 56px; padding: ${space(8)} ${space(16)}; color: var(--cuttle-color-on-surface-muted); ${body} font-weight: 500; }
  button[part="label"] { border-radius: 99px; }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${ink("8%")}; } }
  [data-collapsible] [part="items"] { padding-inline-start: ${space(12)}; }
`;
/** For the tab bar: the tokens of `navigation-bar`. */
export const tabBar = `[part="base"] { background-color: ${MENU}; }`;
/** For a tab of it. Beside its text, the shape is around both, as in the newer bar of Android. */
export const tabBarItem = `
  [part="base"] { --_icon: 24px; min-height: 80px; color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; font-weight: 500; line-height: 1rem; }
  [part="action"] { row-gap: ${space(4)}; padding: ${space(8)} 0 ${space(12)}; }
  [part="icon"] { width: 64px; height: 32px; border-radius: 99px; transition: background-color var(--cuttle-duration-fast) var(--cuttle-easing); }
  [data-current] { color: var(--cuttle-color-on-surface); }
  [data-current] [part="icon"] { ${chosen} }
  ${WIDE} {
    [part="action"] { isolation: isolate; position: relative; column-gap: ${space(4)}; padding: 0 ${space(16)}; }
    [part="icon"] { width: auto; height: auto; }
    [data-current] [part="icon"] { background-color: transparent; }
    [data-current] [part="action"] { color: var(--cuttle-color-on-secondary-soft); }
    [data-current] [part="action"]::before {
      position: absolute;
      z-index: -1;
      inset: calc(50% - 20px) 0;
      border-radius: 99px;
      background-color: var(--cuttle-color-secondary-soft);
      content: "";
    }
  }
  @media (prefers-reduced-motion: reduce) { [part="icon"] { transition: none; } }
  ${states}
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { ${body} }
  :where(cuttle-table :is(th, td)) { height: 52px; padding: 0 ${space(16)}; border-bottom: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table th) { height: 56px; color: var(--cuttle-color-on-surface-muted); font-weight: 500; }
  :where(cuttle-table[size="small"] :is(th, td)) { height: 36px; }
  :where(cuttle-table[size="large"] :is(th, td)) { height: 64px; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("4%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${ink("8%")}; } }
  :where(cuttle-table tr[aria-selected="true"]) { ${chosen} }
`;

/** For the header of a column in it. */
export const gridHeader = `
  @media (hover: hover) { [part="filter"]:hover { background-color: ${ink("8%")}; } }
`;
/** For the data grid. There is no original, so it is made of our table. */
export const dataGrid = `
  ${surface}
  [part="popup"] { padding: ${space(16)}; }
  [part="base"] { --_box-line: 2px; --_row: 52px; --_head: 56px; --_pad: ${space(16)}; border-radius: 4px; ${body} }
  [data-size="small"] { --_row: 36px; --_head: 40px; }
  [data-size="large"] { --_row: 64px; --_head: 64px; }
  [part="header-row"] { color: var(--cuttle-color-on-surface-muted); }
  [part~="header"] { font-weight: 500; }
  /* No stronger than those of a hovered and a chosen row, which come after it. */
  :where([data-striped]) [part~="row"][data-odd] { --_tint: ${ink("4%")}; }
  @media (hover: hover) { [part~="row"]:hover { --_tint: ${ink("8%")}; } }
  [part~="row"][aria-selected="true"] { --_tint: var(--cuttle-color-secondary-soft); color: var(--cuttle-color-on-secondary-soft); }
`;

/** For the tree. */
export const tree = "";
/** For a row of it: the list, with the height and the text of the tree of Angular Material 22.3.5. */
export const treeItem = `
  :host { --_indent: ${space(24)}; --_start: ${space(12)}; --_box-line: 2px; }
  [part="row"] { gap: ${space(8)}; min-height: 48px; padding-block: ${space(4)}; padding-inline-end: ${space(16)}; border-radius: 99px; ${large} }
  [data-size="small"] > [part="row"] { min-height: 36px; ${body} }
  ::slotted(svg[slot="start"]) { margin-inline-end: ${space(4)}; }
  [data-selected] > [part="row"] { ${chosen} }
  @media (hover: hover) { [part="row"]:hover > [part="effects"] { background-color: ${mix("currentColor", "8%")}; } }
  [data-disabled] > [part="row"] > [part="text"] { opacity: 0.38; }
  ${rippleCss}
`;
/** For a row of a data tree. */
export const dataTreeItem = dataTreeItemCss(treeItem, { radius: "99px" });
/** For the pager of a data tree. */
export const treePager = treePagerCss(treeItem, { hover: ink("8%"), radius: "99px" });
/** For the ribbon. It has no original on the web. */
export const ribbon = ribbonCss({
  tab: 34,
  more: ribbonCard(
    `margin: ${space(4)} ${space(8)} ${space(8)}; border-radius: 16px; background: var(--cuttle-color-surface-raised);`,
  ),
});
/** For what one tab of it shows. */
export const ribbonTab = "";
/** For a group of commands. */
export const ribbonGroup = ribbonGroupCss(12);
/** For a command. */
export const ribbonItem = item;
