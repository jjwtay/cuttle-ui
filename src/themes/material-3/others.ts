/** What shows information in Material 3, from its tokens. It has no alert, so that is ours. */
import { dot, ink, mix, space, strong } from "../../internal/css.js";
import { rippleCss } from "./ripple-css.js";

const SURFACE = "var(--cuttle-color-surface)";
const body = "font-size: 0.875rem; line-height: 1.25rem; letter-spacing: 0;";

/** For the alert. */
export const alert = `
  [part="base"] {
    gap: ${space(12)};
    padding: ${space(14)} ${space(16)};
    border-radius: 12px;
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-on-intent-soft);
    ${body}
  }
  [part="icon"] { width: 20px; height: 20px; }
  [part="title"] { margin-bottom: ${space(4)}; font-size: 1rem; font-weight: 500; }
  [part="close"] { border-radius: 50%; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${mix("currentColor", "8%")}; } }
`;
/** For the toast: the snackbar. */
export const toast = `
  [part="base"] {
    gap: ${space(12)};
    min-width: min(344px, 100%);
    min-height: 48px;
    padding: ${space(8)} ${space(16)};
    border-radius: 4px;
    background-color: ${ink("90%", SURFACE)};
    color: ${SURFACE};
    box-shadow: var(--cuttle-shadow-3);
    ${body}
  }
  [part="base"]:not([data-intent="neutral"]) { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [part="title"] { font-weight: 500; }
  [part="close"] { border-radius: 50%; }
  ::slotted(cuttle-button) { --cuttle-color-neutral-text: currentColor; margin-block: ${space(-4)}; }
  [data-state="open"] { animation: rise 250ms var(--cuttle-easing); }
  [data-state="closing"] { animation: rise 150ms linear reverse forwards; }
  @keyframes rise { from { opacity: 0; transform: translateY(24px); } }
  @media (prefers-reduced-motion: reduce) { [part="base"] { animation: none !important; } }
`;
/** For the place of the toasts. */
export const toaster = `[part="base"] { gap: ${space(8)}; }`;
/** For the badge. */
export const badge = `
  [part="base"] {
    gap: ${space(4)};
    height: 20px;
    padding: 0 ${space(8)};
    border: 1px solid transparent;
    border-radius: 99px;
    font-size: 0.6875rem;
    font-weight: 500;
    line-height: 1rem;
    letter-spacing: 0;
  }
  [data-size="small"] { height: 16px; padding: 0 ${space(4)}; }
  [data-size="large"] { height: 32px; border-radius: 8px; padding: 0 ${space(12)}; font-size: 0.875rem; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-border-control); color: var(--cuttle-intent-text); }
  ${dot(6)}
`;
/** For progress. */
export const progress = `
  [data-shape="bar"] { background-color: ${mix("var(--cuttle-intent-text)", "20%", SURFACE)}; }
  [data-shape="bar"][data-size="small"] { height: 2px; }
  [data-shape="bar"][data-size="large"] { height: 8px; }
  svg { width: 40px; height: 40px; }
  [data-size="small"] svg { width: 20px; height: 20px; }
  [data-size="large"] svg { width: 56px; height: 56px; }
  circle { stroke-width: 4; }
`;
/** For the tabs. */
export const tabs = `
  [part="list"] { box-shadow: inset 0 -1px var(--cuttle-color-border); }
  [part="indicator"] {
    height: 3px;
    border-radius: 3px 3px 0 0;
    transition: translate 250ms var(--cuttle-easing), width 250ms var(--cuttle-easing);
  }
  @media (prefers-reduced-motion: reduce) { [part="indicator"] { transition: none; } }
`;
/** For one tab. */
export const tab = `
  [part="base"] { gap: ${space(8)}; min-height: 48px; padding: 0 ${space(16)}; font-weight: 500; ${body} }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${ink("8%")}; } }
  [data-selected] { color: var(--cuttle-intent-text); }
  [data-disabled] { color: ${ink("38%")}; }
  ${strong("[data-disabled]")} { background: none; }
  ${rippleCss}
`;
/** For what a tab shows. */
export const tabPanel = `[part="base"] { padding: ${space(16)} 0; ${body} }`;
/** For the card: the elevated one. */
export const card = `
  [part="base"] {
    border-radius: 12px;
    background-color: ${mix("var(--cuttle-color-surface-raised)", "40%", SURFACE)};
    box-shadow: var(--cuttle-shadow-1);
    ${body}
  }
  [part="header"] { gap: ${space(8)}; padding: ${space(16)}; }
  [part="title"] { font-size: 1.375rem; line-height: 1.75rem; letter-spacing: 0; }
  [part="description"], [part="content"] { color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { padding: ${space(16)}; }
  [data-has-title] [part="content"], [data-has-description] [part="content"] { padding-top: 0; }
  [part="actions"] { gap: ${space(8)}; padding: 0 ${space(16)} ${space(16)}; }
`;
