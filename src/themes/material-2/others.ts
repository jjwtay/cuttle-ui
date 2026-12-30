/** What shows information in Material UI, from `Alert.js`, `Chip.js`, `Tabs.js`, `Card.js` and others. */
import { dot, ink, mix, space } from "../../internal/css.js";
import { rippleCss } from "./ripple-css.js";

const SURFACE = "var(--cuttle-color-surface)";
/** The lowest shadow of Material, for a paper that lies on the page. */
export const lowShadow = [
  ["0 2px 1px -1px", 20],
  ["0 1px 1px 0", 14],
  ["0 1px 3px 0", 12],
]
  .map(([size, part]) => `${size} ${mix("var(--cuttle-color-shadow)", `${part}%`)}`)
  .join(", ");
const body = "font-size: 0.875rem; line-height: 1.43; letter-spacing: 0.01071em;";

/** For the alert. */
export const alert = `
  [part="base"] {
    gap: ${space(12)};
    padding: ${space(6)} ${space(16)};
    border-radius: var(--cuttle-radius-container);
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-on-intent-soft);
    ${body}
  }
  [part="icon"] { width: 22px; height: 22px; padding: ${space(7)} 0; color: var(--cuttle-intent-text); }
  [part="body"] { padding: ${space(8)} 0; }
  [part="title"] { margin: -2px 0 0.35em; font-size: 1rem; font-weight: 500; line-height: 1.5; }
  [part="close"] { width: 30px; height: 30px; margin: ${space(4)} ${space(-8)} 0 0; border-radius: 50%; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${mix("currentColor", "8%")}; } }
`;

/** For the toast: `SnackbarContent.js`, or an alert when it has an intent. */
export const toast = `
  [part="base"] {
    gap: ${space(12)};
    min-width: min(288px, 100%);
    padding: ${space(6)} ${space(16)};
    border-radius: var(--cuttle-radius-container);
    background-color: ${ink("90%", SURFACE)};
    color: ${SURFACE};
    box-shadow: var(--cuttle-shadow-3);
    ${body}
  }
  [part="base"]:not([data-intent="neutral"]) {
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-on-intent-soft);
  }
  [part="body"] { padding: ${space(8)} 0; }
  [part="title"] { font-weight: 500; }
  [part="close"] { width: 30px; height: 30px; margin-inline-end: ${space(-8)}; border-radius: 50%; }
  ::slotted(cuttle-button) { --cuttle-color-neutral-text: currentColor; margin-inline-end: ${space(-8)}; }
  [data-state="open"] { animation: grow 225ms var(--cuttle-easing); }
  [data-state="closing"] { animation: grow 195ms var(--cuttle-easing) reverse forwards; }
  @keyframes grow { from { opacity: 0; transform: scale(0.75, 0.5625); } }
  @media (prefers-reduced-motion: reduce) { [part="base"] { animation: none !important; } }
`;
/** For the place of the toasts. */
export const toaster = `[part="base"] { gap: ${space(8)}; }`;

/** For the badge: `Chip.js`. */
export const badge = `
  [part="base"] {
    gap: ${space(4)};
    height: 24px;
    padding: 0 ${space(8)};
    border: 1px solid transparent;
    border-radius: 16px;
    font-size: 0.8125rem;
    line-height: 1.5;
  }
  [data-size="small"] { height: 20px; padding: 0 ${space(6)}; font-size: 0.75rem; }
  [data-size="large"] { height: 32px; padding: 0 ${space(12)}; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: ${mix("var(--cuttle-intent-text)", "70%")}; color: var(--cuttle-intent-text); }
  ${dot(8)}
`;

/** For progress: `LinearProgress.js` and `CircularProgress.js`. */
export const progress = `
  [data-shape="bar"] { background-color: ${mix("var(--cuttle-intent-text)", "38%", SURFACE)}; }
  [data-shape="bar"][data-size="small"] { height: 2px; }
  [data-shape="bar"][data-size="large"] { height: 8px; }
  svg { width: 40px; height: 40px; }
  [data-size="small"] svg { width: 20px; height: 20px; }
  [data-size="large"] svg { width: 56px; height: 56px; }
  circle { r: 20.2px; stroke-width: 3.6; }
  [data-endless] svg [part="indicator"] { animation: dash 1.4s ease-in-out infinite; }
  @keyframes dash {
    0% { stroke-dasharray: 1 200; stroke-dashoffset: 0; }
    50% { stroke-dasharray: 80 200; stroke-dashoffset: -12; }
    100% { stroke-dasharray: 1 200; stroke-dashoffset: -99; }
  }
  @media (prefers-reduced-motion: reduce) { [data-endless] svg [part="indicator"] { animation: none; } }
`;

/** For the tabs. */
export const tabs = `
  [part="indicator"] {
    transition: translate 300ms var(--cuttle-easing), width 300ms var(--cuttle-easing);
  }
  @media (prefers-reduced-motion: reduce) { [part="indicator"] { transition: none; } }
`;
/** For one tab. */
export const tab = `
  [part="base"] {
    gap: ${space(8)};
    min-width: 90px;
    max-width: 360px;
    min-height: 48px;
    padding: ${space(12)} ${space(16)};
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.25;
    letter-spacing: 0.02857em;
    text-transform: uppercase;
  }
  [data-selected] { color: var(--cuttle-intent-text); }
  [data-disabled] { color: ${ink("38%")}; }
  ${rippleCss}
`;
/** For what a tab shows. */
export const tabPanel = `[part="base"] { padding: ${space(24)} 0; font-size: 1rem; line-height: 1.5; }`;

/** For the card. */
export const card = `
  [part="base"] {
    border-radius: var(--cuttle-radius-container);
    background-color: ${mix("white", "5.1%", SURFACE)};
    box-shadow: ${lowShadow};
    ${body}
  }
  [part="header"] { gap: ${space(8)}; padding: ${space(16)}; }
  [part="title"] { font-size: 1.5rem; line-height: 1.334; letter-spacing: 0; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { padding: ${space(16)}; }
  [data-has-title] [part="content"], [data-has-description] [part="content"] { padding-top: 0; }
  [part="actions"] { gap: ${space(8)}; padding: ${space(8)}; }
`;
