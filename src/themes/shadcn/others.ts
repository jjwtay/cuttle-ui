/** What shows information in shadcn/ui, from `alert.tsx`, `badge.tsx`, `tabs.tsx`, `card.tsx` and others. */
import { dot, ink, mix, space } from "../../internal/css.js";

const text = "font-size: var(--cuttle-font-size-md); line-height: 1.25rem;";
const RAISED = "var(--cuttle-color-surface-raised)";

/** For the alert. It has a text in the color of its intent, on the color of a card. */
export const alert = `
  [part="base"] {
    gap: ${space(12)};
    padding: ${space(11)} ${space(15)};
    border: 1px solid var(--cuttle-color-border);
    border-radius: var(--cuttle-radius-container);
    background-color: ${RAISED};
    color: var(--cuttle-intent-text);
    ${text}
  }
  [part="base"][data-intent="info"], [part="base"][data-intent="neutral"] { color: var(--cuttle-color-on-surface); }
  [part="icon"], ::slotted(svg[slot="start"]) { width: 16px; height: 16px; translate: 0 2px; }
  [part="title"] { margin-bottom: 2px; font-weight: var(--cuttle-font-weight-strong); letter-spacing: -0.025em; }
  [data-has-title]:is([data-intent="info"], [data-intent="neutral"]) [part="message"] {
    color: var(--cuttle-color-on-surface-muted);
  }
  [part="close"] { margin: -2px ${space(-4)}; border-radius: 4px; font-size: 0.8rem; }
`;

/** For the toast: `sonner.tsx`. */
export const toast = `
  [part="base"] {
    gap: ${space(8)};
    width: min(356px, 100%);
    padding: ${space(15)};
    border: 1px solid var(--cuttle-color-border);
    border-radius: var(--cuttle-radius-container);
    background-color: ${RAISED};
    box-shadow: var(--cuttle-shadow-3);
    font-size: 0.8125rem;
    line-height: 1.5;
  }
  [part="icon"] { width: 16px; height: 16px; color: var(--cuttle-intent-text); }
  [part="title"] { font-weight: var(--cuttle-font-weight-strong); }
  [data-has-title] [part="message"] { color: var(--cuttle-color-on-surface-muted); }
  [part="close"] { border-radius: 4px; font-size: 0.8rem; }
  [data-state="open"] { animation: rise 200ms ease; }
  [data-state="closing"] { animation: rise 200ms ease reverse forwards; }
  @keyframes rise { from { opacity: 0; translate: 0 16px; } }
  @media (prefers-reduced-motion: reduce) { [part="base"] { animation: none !important; } }
`;
/** For the place of the toasts. */
export const toaster = `[part="base"] { gap: ${space(14)}; }`;

/** For the badge. */
export const badge = `
  [part="base"] {
    gap: ${space(4)};
    padding: 1px ${space(7)};
    border: 1px solid transparent;
    border-radius: 99px;
    font-size: 0.75rem;
    font-weight: var(--cuttle-font-weight-strong);
    line-height: 1rem;
  }
  [data-size="small"] { padding: 0 ${space(5)}; font-size: 0.6875rem; }
  [data-size="large"] { padding: 3px ${space(9)}; font-size: 0.875rem; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-color-border); color: var(--cuttle-intent-text); }
  ${dot(8)}
`;

/** For progress. The circle is the `Loader2` icon of `spinner.tsx`. */
export const progress = `
  [data-shape="bar"] { height: 8px; border-radius: 99px; background-color: ${mix("var(--cuttle-intent-text)", "20%")}; }
  [data-shape="bar"][data-size="small"] { height: 4px; }
  [data-shape="bar"][data-size="large"] { height: 12px; }
  svg { width: 24px; height: 24px; }
  [data-size="small"] svg { width: 16px; height: 16px; }
  [data-size="large"] svg { width: 40px; height: 40px; }
  circle { stroke-width: 4; stroke-linecap: round; }
  [part="base"]:not([data-endless]) svg [part="track"] { stroke: ${mix("var(--cuttle-intent-text)", "20%")}; }
  [data-endless] svg { animation-duration: 1s; }
  [data-endless] svg [part="indicator"] { stroke-dashoffset: 25; }
`;

/** For the tabs. */
export const tabs = `
  [part="base"] { gap: ${space(8)}; }
  [part="list"] {
    align-self: flex-start;
    height: 36px;
    padding: 3px;
    border-radius: 10px;
    background-color: var(--cuttle-color-neutral);
  }
  [part="indicator"] { display: none; }
`;
/** For one tab. */
export const tab = `
  [part="base"] {
    gap: ${space(6)};
    padding: 0 ${space(8)};
    border: 1px solid transparent;
    border-radius: 8px;
    color: ${ink("70%")};
    font-size: var(--cuttle-font-size-md);
    font-weight: var(--cuttle-font-weight-strong);
    transition: color 150ms, background-color 150ms;
  }
  ::slotted(svg) { width: 16px; height: 16px; }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { color: var(--cuttle-color-on-surface); } }
  [data-selected] {
    border-color: ${mix("var(--cuttle-color-field-fill)", "100%")};
    background: linear-gradient(var(--cuttle-color-field-fill), var(--cuttle-color-field-fill)) var(--cuttle-color-surface);
    color: var(--cuttle-color-on-surface);
    box-shadow: var(--cuttle-shadow-2);
  }
  :host(:focus-visible) [part="base"] { outline-width: 2px; outline-offset: -2px; }
  [data-disabled] { opacity: 0.5; }
`;
/** For what a tab shows. */
export const tabPanel = `[part="base"] { ${text} }`;

/** For the card. */
export const card = `
  [part="base"] {
    gap: ${space(24)};
    padding: ${space(23)} 0;
    border: 1px solid var(--cuttle-color-border);
    border-radius: 14px;
    box-shadow: var(--cuttle-shadow-2);
    ${text}
  }
  [part="media"] { margin-top: ${space(-23)}; }
  [part="header"], [part="content"], [part="actions"] { padding: 0 ${space(23)}; }
  [part="heading"] { display: grid; gap: ${space(8)}; }
  [part="title"] { font-size: 1rem; font-weight: 600; line-height: 1; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); }
  [part="actions"] { gap: ${space(8)}; }
`;
