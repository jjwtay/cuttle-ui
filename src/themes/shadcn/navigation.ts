/** From `item.tsx`, `breadcrumb.tsx`, `pagination.tsx`, `sidebar.tsx` and `table.tsx`. */
import { ink, tint } from "../../internal/css.js";

const ACCENT = tint("var(--cuttle-color-on-surface)", 4);
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.25rem;";

/** For the list. */
export const list = "";
/** For a row of it. */
export const listItem = `
  [part="base"] { border-radius: 8px; ${text} }
  [part="action"] { gap: 10px; padding: 12px 16px; }
  [part="text"] { font-weight: var(--cuttle-font-weight-strong); }
  [part="description"] { display: block; margin-top: 4px; font-weight: 400; }
  ::slotted(svg) { width: 16px; height: 16px; }
  ::slotted([slot="end"]) { margin-inline-end: 16px; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${ACCENT}; } }
  [data-selected] { background-color: ${ink("7%")}; }
  [data-disabled] [part="action"] { opacity: 0.5; }
`;
/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { gap: 10px; ${text} }`;
/** For a step of it. */
export const breadcrumbItem = `
  :host { gap: 10px; }
  @media (hover: hover) { a[part="base"]:hover { color: var(--cuttle-color-on-surface); } }
  [data-current] { color: var(--cuttle-color-on-surface); }
  [part="separator"] svg { width: 14px; height: 14px; }
`;
/** For the pagination. The current page is an outline button, and not in the color of the intent. */
export const pagination = `
  [part="base"] { --_size: 36px; gap: 4px; font-weight: var(--cuttle-font-weight-strong); ${text} }
  [data-size="small"] { --_size: 32px; }
  [data-size="large"] { --_size: 40px; }
  [part~="page"], [part="gap"] { padding: 0 6px; border: 1px solid transparent; border-radius: 8px; }
  svg { width: 16px; height: 16px; }
  @media (hover: hover) { [part~="page"]:not(:disabled):hover { background-color: ${ACCENT}; } }
  [aria-current] { border-color: var(--cuttle-color-border); background-color: var(--cuttle-color-field-fill); color: var(--cuttle-intent-text); box-shadow: var(--cuttle-shadow-1); }
  [part~="page"]:disabled { opacity: 0.5; }
`;
/** For the app bar, which is the header of its examples. */
export const appBar = `
  [part="base"] { gap: 8px; min-height: 56px; padding: 0 16px; border-bottom: 1px solid var(--cuttle-color-border); ${text} }
  [part="title"] { margin-inline-end: 8px; font-size: 1rem; font-weight: var(--cuttle-font-weight-strong); }
  [part="content"], [part="end"] { gap: 4px; }
`;
/** For the navigation: the sidebar. */
export const nav = `[part="base"] { padding: 8px; }`;
/** For a page in it. */
export const navItem = `
  :host(:not(:first-child)) { margin-top: 4px; }
  [part="base"] { border-radius: 8px; ${text} }
  [part="action"] { gap: 8px; padding: 8px; }
  ::slotted(svg) { width: 16px; height: 16px; }
  ::slotted([slot="end"]) { margin-inline-end: 8px; }
  @media (hover: hover) { [data-usable]:hover { background-color: ${ACCENT}; } }
  [data-current] { background-color: ${ink("7%")}; font-weight: var(--cuttle-font-weight-strong); }
  [data-disabled] [part="action"] { opacity: 0.5; }
`;
/** For pages that belong together. */
export const navGroup = `
  :host(:not(:first-child)) { margin-top: 4px; }
  div[part="label"] { gap: 8px; height: 32px; padding: 0 8px; color: ${ink("70%")}; font-size: 0.75rem; font-weight: var(--cuttle-font-weight-strong); }
  button[part="label"] { gap: 8px; padding: 8px; border-radius: 8px; ${text} }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${ACCENT}; } }
  ::slotted(svg), [part="arrow"] { width: 16px; height: 16px; }
  [data-collapsible] [part="items"] { margin-inline-start: 15px; padding-inline-start: 10px; border-inline-start: 1px solid var(--cuttle-color-border); }
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { ${text} }
  :where(cuttle-table :is(th, td)) { padding: 8px; }
  :where(cuttle-table th) { height: 40px; padding-block: 0; font-weight: var(--cuttle-font-weight-strong); }
  :where(cuttle-table[size="small"] :is(th, td)) { height: auto; padding-block: 4px; }
  :where(cuttle-table[size="large"] :is(th, td)) { padding-block: 12px; }
  :where(cuttle-table tr) { border-bottom: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table tbody tr:last-child) { border-bottom: 0; }
  :where(cuttle-table caption) { padding-top: 16px; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("3%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${ink("4%")}; } }
  :where(cuttle-table tr[aria-selected="true"]) { background-color: ${ink("8%")}; }
`;
