/** From the styles of its list, breadcrumb, nav and table. The pagination and the app bar are ours. */
import { ink } from "../../internal/css.js";

const HOVER = "var(--cuttle-color-neutral-hover)";
const STRONG = "font-weight: var(--cuttle-font-weight-strong);";
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.25rem;";

/** For the list. */
export const list = "";
/** For a row of it. */
export const listItem = `
  [part="base"] { border-radius: var(--cuttle-radius-control); ${text} }
  [part="action"] { gap: 8px; min-height: 32px; padding: 6px 8px; }
  [part="description"] { display: block; font-size: 0.75rem; line-height: 1rem; }
  ::slotted(svg) { width: 20px; height: 20px; }
  ::slotted([slot="end"]) { margin-inline-end: 8px; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${HOVER}; } }
  [data-selected] { background-color: ${ink("8%")}; }
  [data-disabled] :is([part="action"], [part="description"]) { color: ${ink("30%")}; }
`;
/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { ${text} }`;
/** For a step of it. */
export const breadcrumbItem = `
  [part="base"] { height: 32px; padding: 0 6px; border-radius: var(--cuttle-radius-control); }
  @media (hover: hover) { a[part="base"]:not([data-current]):hover { background-color: ${HOVER}; color: var(--cuttle-color-on-surface); } }
  [data-current] { color: var(--cuttle-color-on-surface); ${STRONG} }
  [part="separator"] svg { width: 16px; height: 16px; }
`;
/** For the pagination. */
export const pagination = `
  [part="base"] { --_size: 32px; gap: 4px; ${text} }
  [data-size="small"] { --_size: 24px; font-size: 0.75rem; }
  [data-size="large"] { --_size: 40px; font-size: 1rem; }
  [part~="page"], [part="gap"] { padding: 0 6px; border-radius: var(--cuttle-radius-control); }
  @media (hover: hover) { [part~="page"]:not(:disabled):hover { background-color: ${HOVER}; } }
  [aria-current] { background-color: var(--cuttle-intent) !important; color: var(--cuttle-on-intent); ${STRONG} }
  [part~="page"]:disabled { color: ${ink("30%")}; }
`;
/** For the app bar. */
export const appBar = `
  [part="base"] { gap: 8px; min-height: 48px; padding: 0 16px; box-shadow: var(--cuttle-shadow-1); ${text} }
  [part="title"] { margin-inline-end: 12px; font-size: 1rem; line-height: 1.375rem; ${STRONG} }
  [part="content"], [part="end"] { gap: 4px; }
`;
/** For the navigation. */
export const nav = `[part="base"] { padding: 4px 8px; }`;
/** For a page in it. A line shows the current one. */
export const navItem = `
  [part="base"] { border-radius: var(--cuttle-radius-control); ${text} }
  [part="action"] { gap: 12px; min-height: 40px; padding: 10px 8px 10px 10px; }
  ::slotted(svg) { width: 20px; height: 20px; }
  ::slotted([slot="end"]) { margin-inline-end: 8px; }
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
  div[part="label"] { gap: 12px; padding: 12px 10px 8px; font-size: 0.75rem; line-height: 1rem; ${STRONG} }
  button[part="label"] { gap: 12px; min-height: 40px; padding: 10px 8px 10px 10px; border-radius: var(--cuttle-radius-control); ${text} }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${HOVER}; } }
  ::slotted(svg), [part="arrow"] { width: 20px; height: 20px; }
  [data-collapsible] [part="items"] { padding-inline-start: 32px; }
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { ${text} }
  :where(cuttle-table :is(th, td)) { height: 44px; padding: 0 8px; border-bottom: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table th) { font-weight: 400; }
  :where(cuttle-table thead th) { height: 33px; }
  :where(cuttle-table[size="small"] :is(th, td)) { height: 34px; }
  :where(cuttle-table[size="large"] :is(th, td)) { height: 56px; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("3%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${HOVER}; } }
  :where(cuttle-table tr[aria-selected="true"]) { background-color: var(--cuttle-color-primary-soft); color: var(--cuttle-color-on-primary-soft); }
`;
