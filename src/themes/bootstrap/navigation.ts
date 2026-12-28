/** From `list-group`, `breadcrumb`, `pagination`, `navbar`, `nav-pills` and `table`. */
import { ink, mix } from "../../internal/css.js";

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
  :host(:not(:last-child)) [part="base"] { border-bottom: ${LINE}; }
  [part="action"] { gap: 12px; padding: 8px 16px; }
  ::slotted([slot="end"]) { margin-inline-end: 16px; }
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
  [part="separator"] { margin: 0 8px; }
  [part="separator"] svg { display: none; }
  [part="separator"]::before { content: "/"; }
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
  [aria-current] { z-index: 1; border-color: var(--cuttle-intent); background-color: var(--cuttle-intent) !important; color: var(--cuttle-on-intent) !important; }
`;
/** For the app bar: `navbar` with `bg-body-tertiary`. */
export const appBar = `
  [part="base"] { gap: 8px; min-height: 56px; padding: 8px 12px; background-color: ${ink("3%", "var(--cuttle-color-surface)")}; ${text} }
  [part="title"] { margin-inline-end: 16px; font-size: 1.25rem; }
  [part="content"], [part="end"] { gap: 8px; }
`;
/** For the navigation: `nav-pills` that lie under each other. */
export const nav = "";
/** For a page in it. */
export const navItem = `
  [part="base"] { border-radius: 6px; color: ${LINK}; ${text} }
  [part="action"] { gap: 12px; padding: 8px 16px; }
  ::slotted([slot="end"]) { margin-inline-end: 16px; }
  @media (hover: hover) { [data-usable]:not([data-current]):hover { background-color: ${HOVER}; } }
  [data-current] { ${chosen} }
  [data-current] [part="action"]:focus-visible { outline-color: currentColor; }
  [data-disabled] [part="action"] { opacity: 0.5; }
`;
/** For pages that belong together. */
export const navGroup = `
  div[part="label"] { gap: 12px; padding: 8px 16px; color: var(--cuttle-color-on-surface-muted); font-size: 0.875rem; font-weight: 500; }
  button[part="label"] { gap: 12px; padding: 8px 16px; border-radius: 6px; color: ${LINK}; ${text} }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${HOVER}; } }
  [data-collapsible] [part="items"] { padding-inline-start: 16px; }
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { ${text} }
  :where(cuttle-table :is(th, td)) { padding: 8px; border-bottom: ${LINE}; vertical-align: top; }
  :where(cuttle-table th) { font-weight: 700; }
  :where(cuttle-table[size="small"] :is(th, td)) { padding: 4px; }
  :where(cuttle-table[size="large"] :is(th, td)) { padding: 12px; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("5%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${ink("7.5%")}; } }
  :where(cuttle-table tr[aria-selected="true"]) { background-color: ${mix("var(--cuttle-color-primary-text)", "14%")}; }
`;
