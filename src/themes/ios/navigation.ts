/** The list, the card and the app bar of iOS 26. */
import { ink, space, strong } from "../../internal/css.js";
import { fadeUnderBar, glassButtons } from "./glass.js";

const text = "font-size: var(--cuttle-font-size-md); line-height: 1.375rem;";

/** For the list: one white group on the gray page. */
export const list = `
  [part="base"] { overflow: clip; border-radius: var(--cuttle-radius-container); background-color: var(--cuttle-color-surface-raised); }
`;
/** For a row of it. The line above it starts at the text, and a link has an arrow. */
export const listItem = `
  [part="base"] { overflow: clip; padding-inline-end: ${space(16)}; ${text} }
  [part="action"] { gap: ${space(16)}; min-height: 52px; padding: ${space(14)} 0 ${space(14)} ${space(16)}; }
  :host(:not(:first-of-type)) [part="text"]::before {
    position: absolute;
    top: 0;
    width: 100vw;
    height: 1px;
    background-color: var(--cuttle-color-border);
    content: "";
  }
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
  @media (hover: hover) { [data-usable]:hover { background-color: ${ink("calc(3% * var(--cuttle-color-tint-scale))")}; } }
  [data-usable]:has(> [part="action"]:active) { background-color: ${ink("14%")}; }
  [data-selected] { background-color: var(--cuttle-color-primary-soft); color: var(--cuttle-color-on-primary-soft); }
  [data-disabled] :is([part="action"], [part="description"]) { color: ${ink("30%")}; }
`;

/** For the card. It looks like a group of a list. */
export const card = `
  [part="base"] { gap: ${space(12)}; padding: ${space(16)}; border-radius: var(--cuttle-radius-container); ${text} }
  [part="media"] { margin: ${space(-16)} ${space(-16)} 0; }
  [part="header"] { gap: ${space(12)}; }
  [part="title"] { font-weight: var(--cuttle-font-weight-strong); }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); font-size: var(--cuttle-font-size-sm); line-height: 1.25rem; }
  [part="actions"] { gap: ${space(8)}; }
  /* Its text is below the other text. */
  [part="actions"] ::slotted(cuttle-button[variant="text"]) { margin-block: ${space(-8)}; margin-inline-start: ${space(-20)}; }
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
`;
