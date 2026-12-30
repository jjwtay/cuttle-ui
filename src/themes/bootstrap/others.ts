/** What shows information in Bootstrap: `alert`, `toast`, `badge`, `progress`, `nav-tabs` and `card`. */
import { dot, ink, mix, space } from "../../internal/css.js";

const LINE = "var(--cuttle-border-width) solid var(--cuttle-color-border)";
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.5;";

/** For the alert. */
export const alert = `
  [part="base"] {
    gap: ${space(8)};
    padding: ${space(16)};
    border: 1px solid ${mix("var(--cuttle-on-intent-soft)", "30%", "var(--cuttle-intent-soft)")};
    border-radius: var(--cuttle-radius-container);
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-on-intent-soft);
    ${text}
  }
  [part="icon"] { margin-top: 2px; }
  [part="title"] { margin-bottom: ${space(8)}; font-size: 1.25rem; font-weight: 500; line-height: 1.2; }
  [part="close"] { opacity: 0.7; border-radius: 6px; }
  @media (hover: hover) { [part="close"]:hover { opacity: 1; } }
`;
/** For the toast. */
export const toast = `
  [part="base"] {
    gap: ${space(8)};
    width: min(350px, 100%);
    padding: ${space(12)};
    border: ${LINE};
    border-radius: var(--cuttle-radius-container);
    box-shadow: var(--cuttle-shadow-2);
    font-size: 0.875rem;
    line-height: 1.5;
  }
  [part="base"]:not([data-intent="neutral"]) { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [part="title"] { font-weight: 700; }
  [part="close"] { opacity: 0.7; border-radius: 6px; }
  [data-state="open"] { animation: fade 150ms linear; }
  [data-state="closing"] { animation: fade 150ms linear reverse forwards; }
  @keyframes fade { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part="base"] { animation: none !important; } }
`;
/** For the place of the toasts. */
export const toaster = `[part="base"] { gap: ${space(12)}; }`;
/** For the badge. */
export const badge = `
  [part="base"] {
    gap: ${space(4)};
    padding: 0.35em 0.65em;
    border-radius: var(--cuttle-radius-control);
    font-size: 0.75rem;
    font-weight: 700;
    line-height: 1;
  }
  [data-size="small"] { font-size: 0.65rem; }
  [data-size="large"] { font-size: 1rem; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { box-shadow: inset 0 0 0 1px var(--cuttle-intent-text); color: var(--cuttle-intent-text); }
  ${dot(8)}
`;
/** For progress. The circle is `spinner-border`. */
export const progress = `
  [data-shape="bar"] { height: 16px; border-radius: var(--cuttle-radius-control); background-color: ${ink("8%")}; }
  [data-shape="bar"][data-size="small"] { height: 8px; }
  [data-shape="bar"][data-size="large"] { height: 24px; }
  svg { width: 32px; height: 32px; }
  [data-size="small"] svg { width: 16px; height: 16px; }
  [data-size="large"] svg { width: 48px; height: 48px; }
  circle { r: 19px; stroke-width: 5.5; }
  [data-endless] svg { animation-duration: 750ms; }
  [data-endless] svg [part="indicator"] { stroke-dashoffset: 25; }
`;
/** For the tabs. */
export const tabs = `
  [part="list"] { box-shadow: inset 0 -1px var(--cuttle-color-border); }
  [part="indicator"] { display: none; }
`;
/** For one tab. */
export const tab = `
  [part="base"] {
    gap: ${space(8)};
    padding: ${space(8)} ${space(16)};
    border: 1px solid transparent;
    border-radius: 6px 6px 0 0;
    color: var(--cuttle-intent-text);
    ${text}
  }
  @media (hover: hover) {
    [part="base"]:not([data-selected], [data-disabled]):hover { border-color: var(--cuttle-color-border); }
  }
  [data-selected] {
    border-color: var(--cuttle-color-border) var(--cuttle-color-border) var(--cuttle-color-surface);
    background-color: var(--cuttle-color-surface);
    color: var(--cuttle-color-on-surface);
  }
  [data-disabled] { color: ${ink("50%")}; }
`;
/** For what a tab shows. */
export const tabPanel = `[part="base"] { padding: ${space(16)} 0; ${text} }`;
/** For the card. */
export const card = `
  [part="base"] { border: ${LINE}; border-radius: var(--cuttle-radius-container); ${text} }
  [part="header"] { gap: ${space(8)}; padding: ${space(16)} ${space(16)} ${space(8)}; }
  [part="title"] { margin-bottom: ${space(8)}; font-size: 1.25rem; font-weight: 500; line-height: 1.2; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { padding: ${space(16)}; }
  [data-has-title] [part="content"], [data-has-description] [part="content"] { padding-top: 0; }
  [part="actions"] { gap: ${space(8)}; padding: 0 ${space(16)} ${space(16)}; }
`;
