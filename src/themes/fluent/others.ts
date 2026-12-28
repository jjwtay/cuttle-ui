/** What shows information in Fluent, from the styles of its message bar, toast, badge and others. */
import { ink, mix } from "../../internal/css.js";

const text = "font-size: var(--cuttle-font-size-md); line-height: 1.25rem;";

/** For the alert: the message bar. */
export const alert = `
  [part="base"] {
    gap: 8px;
    min-height: 36px;
    padding: 7px 11px;
    border: 1px solid ${mix("var(--cuttle-intent-text)", "40%", "var(--cuttle-intent-soft)")};
    border-radius: var(--cuttle-radius-control);
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-color-on-surface);
    ${text}
  }
  [part="base"]:is([data-intent="info"], [data-intent="neutral"]) {
    border-color: var(--cuttle-color-border);
    background-color: var(--cuttle-color-neutral-soft);
  }
  [part="icon"] { width: 20px; height: 20px; color: var(--cuttle-intent-text); }
  [part="base"][data-intent="info"] [part="icon"] { color: var(--cuttle-color-on-surface-muted); }
  [part="title"] { font-weight: var(--cuttle-font-weight-strong); }
  [part="close"] { margin: -2px 0; border-radius: 4px; font-size: 0.9rem; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${ink("8%")}; } }
`;
/** For the toast. */
export const toast = `
  [part="base"] {
    gap: 8px;
    align-items: flex-start;
    width: min(292px, 100%);
    padding: 12px;
    border-radius: var(--cuttle-radius-control);
    box-shadow: var(--cuttle-shadow-2);
    ${text}
  }
  [part="icon"] { width: 20px; height: 20px; color: var(--cuttle-intent-text); }
  [part="title"], [part="base"]:not([data-has-title]) [part="message"] { font-weight: var(--cuttle-font-weight-strong); }
  ::slotted(cuttle-button) { margin-block: -2px; }
  [part="close"] { margin: -2px 0; border-radius: 4px; font-size: 0.9rem; }
  [data-state="open"] { animation: grow 400ms cubic-bezier(0, 0, 0, 1); }
  [data-state="closing"] { animation: grow 200ms linear reverse forwards; }
  @keyframes grow { from { opacity: 0; translate: 0 16px; } }
  @media (prefers-reduced-motion: reduce) { [part="base"] { animation: none !important; } }
`;
/** For the place of the toasts. */
export const toaster = `[part="base"] { gap: 16px; }`;
/** For the badge. */
export const badge = `
  [part="base"] {
    gap: 2px;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    border: 1px solid transparent;
    border-radius: 99px;
    font-size: 0.75rem;
    font-weight: var(--cuttle-font-weight-strong);
    line-height: 1rem;
  }
  [data-size="small"] { min-width: 16px; height: 16px; padding: 0 3px; font-size: 0.625rem; }
  [data-size="large"] { min-width: 24px; height: 24px; padding: 0 7px; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="solid"][data-intent="neutral"] { background-color: ${ink("10%", "var(--cuttle-color-surface)")}; }
  [data-variant="soft"] {
    border-color: ${mix("var(--cuttle-intent-text)", "40%", "var(--cuttle-intent-soft)")};
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-on-intent-soft);
  }
  [data-variant="outline"] { border-color: currentColor; color: var(--cuttle-intent-text); }
`;
/** For progress. */
export const progress = `
  [data-shape="bar"] { height: 2px; border-radius: 4px; background-color: ${ink("12%")}; }
  [data-shape="bar"][data-size="small"] { height: 1px; }
  [data-shape="bar"][data-size="large"] { height: 4px; }
  svg { width: 32px; height: 32px; }
  [data-size="small"] svg { width: 20px; height: 20px; }
  [data-size="large"] svg { width: 44px; height: 44px; }
  circle { stroke-width: 4; stroke-linecap: round; }
  svg [part="track"] { stroke: ${mix("var(--cuttle-intent-text)", "25%", "var(--cuttle-color-surface)")}; }
`;
/** For the tabs. */
export const tabs = `
  [part="indicator"] {
    height: 3px;
    border-inline: 12px solid transparent;
    border-radius: 99px;
    background-clip: padding-box;
    box-sizing: border-box;
    transition: translate 300ms cubic-bezier(0, 0, 0, 1), width 300ms cubic-bezier(0, 0, 0, 1);
  }
  @media (prefers-reduced-motion: reduce) { [part="indicator"] { transition: none; } }
`;
/** For one tab. */
export const tab = `
  [part="base"] { gap: 6px; padding: 12px; border-radius: var(--cuttle-radius-control); ${text} }
  ::slotted(svg) { width: 20px; height: 20px; }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { color: var(--cuttle-color-on-surface); } }
  [data-selected] { color: var(--cuttle-color-on-surface); font-weight: var(--cuttle-font-weight-strong); }
  [data-disabled] { color: ${ink("30%")}; }
`;
/** For what a tab shows. */
export const tabPanel = `[part="base"] { padding: 12px; ${text} }`;
/** For the card. */
export const card = `
  [part="base"] {
    gap: 12px;
    padding: 12px;
    border-radius: var(--cuttle-radius-control);
    box-shadow: var(--cuttle-shadow-1);
    ${text}
  }
  [part="media"] { margin: -12px -12px 0; }
  [part="header"] { gap: 12px; }
  [part="title"] { font-weight: var(--cuttle-font-weight-strong); }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; line-height: 1rem; }
  [part="actions"] { gap: 8px; }
`;
