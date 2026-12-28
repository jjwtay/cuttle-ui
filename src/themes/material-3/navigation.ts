/** From the tokens of `list`, `navigation-drawer`, `top-app-bar` and others. The rest is made of those. */
import { ink, mix } from "../../internal/css.js";
import { rippleCss } from "./ripple-css.js";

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
export const list = `[part="base"] { padding: 8px 0; }`;
/** For a row of it. */
export const listItem = `
  [part="base"] { min-height: 56px; ${large} }
  [data-has-description] { min-height: 72px; }
  [part="action"] { gap: 16px; padding: 8px 16px; }
  ::slotted(svg[slot="start"]) { color: var(--cuttle-color-on-surface-muted); }
  ::slotted([slot="end"]) { margin-inline-end: 16px; color: var(--cuttle-color-on-surface-muted); font-size: 0.6875rem; }
  [part="description"] { display: block; ${body} }
  [data-selected] { ${chosen} }
  [data-selected] [part="description"] { color: inherit; }
  ${states}
`;
/** For the breadcrumb. */
export const breadcrumb = `[part="base"] { gap: 4px; ${body} }`;
/** For a step of it. */
export const breadcrumbItem = `
  :host { gap: 4px; }
  [part="base"] { padding: 6px 8px; border-radius: 8px; font-weight: 500; }
  @media (hover: hover) { a[part="base"]:hover { background-color: ${ink("8%")}; } }
  [data-current] { color: var(--cuttle-color-on-surface); }
`;
/** For the pagination. */
export const pagination = `
  [part="base"] { --_size: 40px; gap: 4px; ${body} font-weight: 500; }
  [data-size="small"] { --_size: 32px; }
  [data-size="large"] { --_size: 48px; font-size: 1rem; }
  [part~="page"], [part="gap"] { padding: 0 6px; border-radius: 99px; }
  @media (hover: hover) { [part~="page"]:not(:disabled):hover { background-color: ${ink("8%")}; } }
  [aria-current] { background-color: var(--cuttle-intent) !important; color: var(--cuttle-on-intent); }
  [part~="page"]:disabled { opacity: 0.38; }
`;
/** For the app bar. */
export const appBar = `
  [part="base"] { gap: 8px; min-height: 64px; padding: 0 16px; ${body} }
  [part="title"] { margin-inline-end: 16px; font-size: 1.375rem; line-height: 1.75rem; letter-spacing: 0; }
  [part="content"], [part="end"] { gap: 4px; }
  :host([sticky]) [data-intent="neutral"] { background-color: ${LOW}; }
`;
/** For the navigation. */
export const nav = `[part="base"] { padding: 12px; }`;
/** For a page in it. */
export const navItem = `
  [part="base"] { min-height: 56px; border-radius: 99px; color: var(--cuttle-color-on-surface-muted); ${body} font-weight: 500; }
  [part="action"] { gap: 12px; padding: 8px 16px; }
  ::slotted([slot="end"]) { margin-inline-end: 16px; }
  [data-current] { ${chosen} }
  ${states}
`;
/** For pages that belong together. */
export const navGroup = `
  [part="label"] { gap: 12px; min-height: 56px; padding: 8px 16px; color: var(--cuttle-color-on-surface-muted); ${body} font-weight: 500; }
  button[part="label"] { border-radius: 99px; }
  @media (hover: hover) { button[part="label"]:hover { background-color: ${ink("8%")}; } }
  [data-collapsible] [part="items"] { padding-inline-start: 12px; }
`;
/** For the table. It is in the page, so its rules have the name of the component. */
export const table = `
  :where(cuttle-table table) { ${body} }
  :where(cuttle-table :is(th, td)) { height: 52px; padding: 0 16px; border-bottom: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table th) { height: 56px; color: var(--cuttle-color-on-surface-muted); font-weight: 500; }
  :where(cuttle-table[size="small"] :is(th, td)) { height: 36px; }
  :where(cuttle-table[size="large"] :is(th, td)) { height: 64px; }
  :where(cuttle-table[striped] tbody tr:nth-of-type(odd)) { background-color: ${ink("4%")}; }
  @media (hover: hover) { :where(cuttle-table[hover] tbody tr:hover) { background-color: ${ink("8%")}; } }
  :where(cuttle-table tr[aria-selected="true"]) { ${chosen} }
`;
