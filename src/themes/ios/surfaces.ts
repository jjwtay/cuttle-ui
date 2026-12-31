/** Groups, sheets and small pieces, from Apple's guidelines and from Framework7. */
import { UNDER } from "../../internal/bar-variables.js";
import { chosenChip, ink, mix, space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { closeButton, surface } from "./popups.js";
import { pill, segment } from "./segments.js";

const text = "font-size: var(--cuttle-font-size-md); line-height: 1.375rem;";
const HOVER = ink("calc(3% * var(--cuttle-color-tint-scale))");
/** 1 in a dark color theme, and 0 in a light one. */
const DARK = "(var(--cuttle-color-tint-scale) - 1)";
const STRONG = "font-weight: var(--cuttle-font-weight-strong);";

/** For the divider. */
export const divider = `[part="base"] { gap: ${space(12)}; font-size: 0.8125rem; line-height: 1.125rem; }`;
/** For the accordion: a group like that of a list. */
export const accordion = `
  [part="base"] { overflow: clip; border-radius: var(--cuttle-radius-container); background-color: var(--cuttle-color-surface-raised); }
`;
/** For a section of it. Its arrow points at the title while closed. */
export const accordionItem = `
  [part="base"] { ${text} }
  [part="trigger"] { gap: ${space(12)}; min-height: 52px; padding: ${space(14)} ${space(16)}; }
  :host(:not(:first-of-type)) [part="trigger"]::before {
    position: absolute;
    top: 0;
    inset-inline: ${space(16)} 0;
    height: 1px;
    background-color: var(--cuttle-color-border);
    content: "";
  }
  [part="trigger"]:disabled { color: ${ink("30%")}; }
  @media (hover: hover) { [part="trigger"]:enabled:hover { background-color: ${HOVER}; } }
  [part="trigger"]:enabled:active { background-color: ${ink("14%")}; }
  [part="arrow"] { width: 22px; height: 22px; color: var(--cuttle-color-primary-text); rotate: -90deg; }
  [part="arrow"]:dir(rtl) { rotate: 90deg; }
  [data-open] [part="arrow"] { rotate: 0deg; }
  [part="trigger"]:disabled [part="arrow"] { color: inherit; }
  [part="content"] { padding: 0 ${space(16)} ${space(16)}; }
`;
/** For the popover. */
export const popover = `
  ${surface}
  [part="popup"] { gap: ${space(8)}; padding: ${space(20)}; ${text} }
  /* Room for the focus ring of what is at the edge. */
  [part="content"] { margin: ${space(-4)}; padding: ${space(4)}; }
  [part="title"] { ${STRONG} }
`;
/** For the drawer: a sheet. In the dark it is lighter than the page, and its groups are lighter still, as in iOS. */
export const drawer = `
  [part="base"] { --_width: 340px; --_group: var(--cuttle-color-surface-raised); }
  [part="panel"] {
    --cuttle-color-surface-raised: ${mix("white", `calc(8% * ${DARK})`, "var(--_group)")};
    background-color: ${mix("var(--_group)", `calc(100% * ${DARK})`, "var(--cuttle-color-surface)")};
    box-shadow: var(--cuttle-shadow-4);
    ${text}
  }
  [data-side="start"] [part="panel"] { border-start-end-radius: 34px; border-end-end-radius: 34px; }
  [data-side="end"] [part="panel"] { border-start-start-radius: 34px; border-end-start-radius: 34px; }
  [data-side="top"] [part="panel"] { border-radius: 0 0 34px 34px; }
  [data-side="bottom"] [part="panel"] { border-radius: 34px 34px 0 0; }
  [part="header"] { padding: ${space(24)} ${space(24)} ${space(12)}; }
  [part="title"] { font-size: 1.375rem; font-weight: 700; line-height: 1.75rem; }
  [data-closable] [part="header"] { box-sizing: border-box; min-height: 64px; }
  [data-closable] [part="title"] { padding-inline-end: 44px; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); font-size: var(--cuttle-font-size-sm); line-height: 1.25rem; }
  [part="content"] { padding: ${space(4)} ${space(24)} ${space(24)}; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="content"] { padding-top: ${space(24)}; }
  [part="actions"] { gap: ${space(8)}; padding: ${space(12)} ${space(24)} ${space(24)}; }
  [part="actions"] ::slotted(cuttle-button) { --_float: ${ink("calc(8% * var(--cuttle-color-tint-scale))")}; flex: 1 1 0; }
  ${closeButton}
  [part="close"] { position: absolute; top: ${space(16)}; inset-inline-end: ${space(16)}; }
  [data-state="open"] [part="scrim"] { animation: drawer-fade var(--cuttle-duration-normal) linear; }
  [data-state="open"] [part="panel"] { animation: drawer-slide 450ms var(--cuttle-easing); }
  [data-state="closing"] [part="scrim"] { animation: drawer-fade 250ms linear reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: drawer-slide 250ms ease-in reverse forwards; }
  @media (prefers-reduced-motion: reduce) { [part="scrim"], [part="panel"] { animation: none !important; } }
`;
/** For the chip. */
export const chip = `
  [part="base"] { --_x: ${space(14)}; height: 36px; border: 1px solid transparent; border-radius: 99px; font-size: var(--cuttle-font-size-sm); line-height: 1.25rem; }
  [data-size="small"] { --_x: ${space(10)}; height: 28px; font-size: 0.8125rem; }
  [data-size="large"] { --_x: ${space(18)}; height: 44px; font-size: var(--cuttle-font-size-md); }
  [part="action"] { gap: ${space(6)}; padding: 0 calc(var(--_x) - 1px); }
  ::slotted(svg), [part="mark"] { width: 18px; height: 18px; }
  ::slotted(cuttle-avatar) { margin-inline-start: ${space(-10)}; }
  [data-removable] [part="action"] { padding-inline-end: ${space(4)}; }
  [part="remove"] { margin-inline-end: ${space(5)}; }
  [data-size="small"] [part="remove"] { margin-inline-end: 1px; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-border-control); color: var(--cuttle-intent-text); }
  ${chosenChip}
  @media (hover: hover) {
    [data-selectable]:not([data-disabled]):hover [part="effects"], [part="remove"]:hover { background-color: ${mix("currentColor", "6%")}; }
  }
  [data-disabled] { border-color: transparent; background-color: ${ink("8%")}; color: ${ink("30%")}; }
`;
/** For joined buttons: a small gap, because gray ones have no edge. */
export const buttonGroup = `[part="base"] { gap: 2px; }`;
/** For one of the segments. Each of them has its own capsule, because several can be chosen. */
export const toggle = `
  ${segment}
  [part="base"] { isolation: isolate; border-radius: 99px; background-color: ${ink("calc(9% * var(--cuttle-color-tint-scale))", UNDER)}; }
  [data-size="small"] { min-height: 32px; padding: ${space(4)} ${space(12)}; font-size: 0.8125rem; }
  [data-size="large"] { min-height: 44px; padding: ${space(10)} ${space(20)}; font-size: var(--cuttle-font-size-md); }
  ${extraSmall({ side: 9 })}
  [data-selected]::before { position: absolute; z-index: -1; inset: 2px; ${pill} content: ""; }
  @media (hover: hover) { [part="base"]:not([data-disabled], [data-selected]):hover { background-color: ${ink("calc(13% * var(--cuttle-color-tint-scale))", UNDER)}; } }
`;
/** For the group of them. */
export const toggleGroup = `[part="label"] { color: var(--cuttle-color-on-surface-muted); font-size: var(--cuttle-font-size-sm); }`;
/** For the avatar. */
export const avatar = `
  [part="base"] {
    --_size: 40px;
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-on-intent-soft);
    font-size: 1rem;
    ${STRONG}
  }
  [data-intent="neutral"] { background-color: var(--cuttle-color-secondary); color: var(--cuttle-color-on-secondary); }
  [data-size="small"] { --_size: 28px; font-size: 0.6875rem; }
  [data-size="large"] { --_size: 60px; font-size: 1.5rem; }
  [data-shape="square"] { border-radius: 24%; }
`;
/** For the skeleton. */
export const skeleton = `
  [part="base"] { border-radius: 8px; background-color: ${ink("calc(8% * var(--cuttle-color-tint-scale))")}; animation: skeleton-pulse 1.6s ease-in-out infinite; }
  [data-shape="circle"] { border-radius: 50%; }
  [data-shape="box"] { border-radius: var(--cuttle-radius-container); }
`;
