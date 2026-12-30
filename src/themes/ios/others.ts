/** What shows information, from Apple's guidelines and from Framework7. iOS has no alert in a page. */
import { dot, ink, mix, space } from "../../internal/css.js";
import { SAFE } from "../../internal/safe-area.js";
import { glass, solidGlass } from "./glass.js";
import { pill, segment, TROUGH } from "./segments.js";

const text = "font-size: var(--cuttle-font-size-md); line-height: 1.375rem;";
const small = "font-size: var(--cuttle-font-size-sm); line-height: 1.25rem;";
const STRONG = "font-weight: var(--cuttle-font-weight-strong);";

/** For the alert. */
export const alert = `
  [part="base"] {
    gap: ${space(12)};
    padding: ${space(14)} ${space(16)};
    border-radius: 20px;
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-color-on-surface);
    ${small}
  }
  [part="icon"] { width: 22px; height: 22px; margin-top: -1px; color: var(--cuttle-intent-text); }
  [part="title"] { ${STRONG} }
  /* Beside the first line, and it does not make the box higher. */
  ::slotted(cuttle-button) { margin-block: ${space(-6)}; margin-inline-end: ${space(-8)}; }
  [part="close"] { width: 32px; height: 32px; margin: -6px; border-radius: 50%; font-size: 1.125rem; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${ink("8%")}; } }
`;
/** For the toast: a message like that of another app, made of glass. */
export const toast = `
  [part="base"] {
    gap: ${space(12)};
    box-sizing: border-box;
    width: 100%;
    padding: ${space(14)} ${space(16)};
    border-radius: 24px;
    ${small}
    ${glass("85%")}
  }
  ${solidGlass('[part="base"]')}
  [part="icon"] { width: 24px; height: 24px; color: var(--cuttle-intent-text); }
  [part="title"] { ${STRONG} }
  ::slotted(cuttle-button) { margin-block: ${space(-6)}; }
  [part="close"] { width: 32px; height: 32px; margin: -6px; border-radius: 50%; font-size: 1.125rem; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${ink("8%")}; } }
  [data-state="open"] { animation: arrive var(--cuttle-duration-normal) var(--cuttle-easing); }
  [data-state="closing"] { animation: arrive 200ms linear reverse forwards; }
  @keyframes arrive { from { opacity: 0; scale: 0.9; } }
  @media (prefers-reduced-motion: reduce) { [part="base"] { animation: none !important; } }
`;
/** For the place of the toasts, which all have the same width: that of a phone. */
export const toaster = `[part="base"] { gap: ${space(8)}; width: min(380px, 100vw - 32px - 2 * ${SAFE.inline}); }`;
/** For the badge. */
export const badge = `
  [part="base"] {
    gap: 2px;
    min-width: 20px;
    height: 20px;
    padding: 0 ${space(6)};
    border: 1px solid transparent;
    border-radius: 99px;
    font-size: 0.8125rem;
    ${STRONG}
    line-height: 1.125rem;
  }
  [data-size="small"] { min-width: 16px; height: 16px; padding: 0 ${space(4)}; font-size: 0.6875rem; line-height: 0.875rem; }
  [data-size="large"] { min-width: 26px; height: 26px; padding: 0 ${space(10)}; font-size: var(--cuttle-font-size-sm); }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: currentColor; color: var(--cuttle-intent-text); }
  ${dot(10)}
`;
/** For progress. The endless circle has the eight spokes of iOS, and is gray like them. */
export const progress = `
  :host(:not([intent])) [data-shape="circle"][data-endless] { --cuttle-intent-text: var(--cuttle-color-on-surface-muted); }
  [data-shape="bar"] { height: 6px; border-radius: 99px; background-color: ${ink("calc(10% * var(--cuttle-color-tint-scale))")}; }
  [data-shape="bar"][data-size="small"] { height: 4px; }
  [data-shape="bar"][data-size="large"] { height: 10px; }
  [data-shape="bar"] [part="indicator"] { border-radius: 99px; }
  svg { width: 34px; height: 34px; }
  [data-size="small"] svg { width: 20px; height: 20px; }
  [data-size="large"] svg { width: 48px; height: 48px; }
  circle { stroke-width: 4; stroke-linecap: round; }
  svg [part="track"] { stroke: ${ink("calc(10% * var(--cuttle-color-tint-scale))")}; }
  @media (forced-colors: none) and (prefers-reduced-motion: no-preference) {
    [data-shape="circle"][data-endless] svg { animation: none; opacity: 0; }
    [data-shape="circle"][data-endless]::after {
      --_spokes: repeating-conic-gradient(from -8deg, black 0deg 16deg, transparent 16.5deg 44.5deg, black 45deg),
        radial-gradient(closest-side, transparent 46%, black 48% 96%, transparent);
      position: absolute;
      inset: 0;
      background: conic-gradient(from 22deg, ${mix("var(--cuttle-intent-text)", "20%")}, var(--cuttle-intent-text));
      content: "";
      animation: tick 800ms steps(8) infinite;
      -webkit-mask: var(--_spokes);
      -webkit-mask-composite: source-in;
      mask: var(--_spokes);
      mask-composite: intersect;
    }
    @keyframes tick { to { rotate: 360deg; } }
  }
`;
/** For the tabs: the segmented control. On a phone it is as wide as the screen. */
export const tabs = `
  [part="base"] { gap: ${space(16)}; }
  [part="list"] { isolation: isolate; align-self: flex-start; padding: 2px; border-radius: 99px; background-color: ${TROUGH}; }
  [part="indicator"] {
    z-index: -1;
    top: 2px;
    bottom: 2px;
    height: auto;
    ${pill}
    transition: translate var(--cuttle-duration-normal) var(--cuttle-easing), width var(--cuttle-duration-normal) var(--cuttle-easing);
  }
  @media (max-width: 600px) { [part="list"] { align-self: stretch; } }
  @media (prefers-reduced-motion: reduce) { [part="indicator"] { transition: none; } }
`;
/** For one tab. */
export const tab = `
  ${segment}
  [part="base"] { border-radius: 99px; }
  @media (max-width: 600px) { :host { flex: 1 0 auto; } }
`;
/** For what a tab shows. */
export const tabPanel = `[part="base"] { ${text} }`;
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
