/** From `Divider.js`, `Accordion.js`, `Popover.js`, `Drawer.js`, `Chip.js`, `ToggleButton.js` and others. */
import { UNDER } from "../../internal/bar-variables.js";
import { chosenChip, ink, mix, space, tint } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { lowShadow } from "./others.js";
import { paper } from "./popups.js";
import { rippleCss } from "./ripple-css.js";
import { LABEL_ROOM } from "../label-room.js";

const SURFACE = "var(--cuttle-color-surface)";
const body = "font-size: 1rem; line-height: 1.5; letter-spacing: 0.00938em;";

/** For the divider. */
export const divider = `
  [part="base"] { gap: 9.6px; color: var(--cuttle-color-on-surface); ${body} }
`;
/** For the accordion: the sections do it. */
export const accordion = "";
/** For a section of an accordion. An open one stands apart from the others. */
export const accordionItem = `
  [part="base"] {
    position: relative;
    background-color: ${mix("white", "5.1%", SURFACE)};
    box-shadow: ${lowShadow};
    ${body}
    transition: margin 150ms var(--cuttle-easing);
  }
  :host(:not(:first-of-type)) [part="base"]:not([data-open]) { border-top: 1px solid var(--cuttle-color-border); }
  :host(:first-of-type) [part="base"] { border-radius: 4px 4px 0 0; }
  :host(:last-of-type) [part="base"] { border-radius: 0 0 4px 4px; }
  :host(:only-of-type) [part="base"] { border-radius: 4px; }
  [data-open] { margin-block: ${space(16)}; }
  :host(:first-of-type) [data-open] { margin-top: 0; }
  :host(:last-of-type) [data-open] { margin-bottom: 0; }
  [part="trigger"] { gap: ${space(12)}; min-height: 48px; padding: 0 ${space(16)}; transition: min-height 150ms var(--cuttle-easing); }
  [data-open] [part="trigger"] { min-height: 64px; }
  [part="trigger"]:focus-visible { background-color: ${ink("12%")}; }
  [part="trigger"]:disabled { opacity: 0.38; }
  [data-disabled] { background-color: ${ink("12%", SURFACE)}; }
  [part="arrow"] { width: 24px; height: 24px; color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { padding: ${space(8)} ${space(16)} ${space(16)}; }
  @media (prefers-reduced-motion: reduce) { [part="base"], [part="trigger"] { transition: none; } }
`;
/** For the popover. */
export const popover = `
  ${paper}
  [part="popup"] { padding: 0; ${body} }
  [part="title"] { padding: ${space(16)} ${space(16)} 0; font-size: 1.25rem; font-weight: 500; line-height: 1.6; }
  [part="content"] { padding: ${space(16)}; }
`;
/** For the drawer. */
export const drawer = `
  [part="panel"] {
    background-color: ${mix("white", "16%", SURFACE)};
    box-shadow: var(--cuttle-shadow-4);
    ${body}
  }
  [part="header"] { padding: ${space(16)}; }
  [part="title"] { font-size: 1.25rem; font-weight: 500; line-height: 1.6; letter-spacing: 0.0075em; }
  [data-closable] [part="title"] { padding-inline-end: 40px; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); font-size: 0.875rem; }
  [part="content"] { padding: 0 ${space(16)} ${space(16)}; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="content"] { padding-top: ${space(16)}; }
  ${LABEL_ROOM}
  [part="actions"] { gap: ${space(8)}; padding: ${space(8)}; }
  [part="close"] {
    position: absolute;
    top: ${space(12)};
    inset-inline-end: ${space(12)};
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--cuttle-color-on-surface-muted);
    font-size: 1.2rem;
  }
  @media (hover: hover) { [part="close"]:hover { background-color: ${ink("8%")}; } }
  [data-state="open"] [part="scrim"] { animation: drawer-fade 225ms linear; }
  [data-state="open"] [part="panel"] { animation: drawer-slide 225ms cubic-bezier(0, 0, 0.2, 1); }
  [data-state="closing"] [part="scrim"] { animation: drawer-fade 195ms linear reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: drawer-slide 195ms cubic-bezier(0, 0, 0.2, 1) reverse forwards; }
  @media (prefers-reduced-motion: reduce) { [part="scrim"], [part="panel"] { animation: none !important; } }
`;
/** For the chip. */
export const chip = `
  [part="base"] {
    --_x: ${space(12)};
    height: 32px;
    border: 1px solid transparent;
    border-radius: 16px;
    font-size: 0.8125rem;
    line-height: 1.5;
  }
  [data-size="small"] { --_x: ${space(8)}; height: 24px; }
  [data-size="large"] { --_x: ${space(14)}; height: 40px; border-radius: 20px; font-size: 0.875rem; }
  [part="action"] { gap: ${space(6)}; padding: 0 calc(var(--_x) - 1px); }
  ::slotted([slot="start"]), [part="mark"] { margin-inline-start: ${space(-4)}; }
  [data-removable] [part="action"] { padding-inline-end: ${space(4)}; }
  [part="remove"] { margin-inline-end: 3px; color: ${mix("currentColor", "85%")}; font-size: 0.875rem; }
  [data-size="small"] [part="remove"] { margin-inline-end: -1px; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: ${mix("var(--cuttle-intent-text)", "70%")}; color: var(--cuttle-intent-text); }
  ${chosenChip}
  @media (hover: hover) {
    [data-selectable]:not([data-disabled]):hover [part="effects"] { background-color: ${mix("currentColor", "8%")}; }
    [part="remove"]:hover { color: inherit; }
  }
  [data-disabled] { opacity: 0.38; }
  ${rippleCss}
`;
/** For joined buttons: `ButtonGroup.js`. */
export const buttonGroup = `[part="base"] { border-radius: var(--cuttle-radius-control); }`;
/** For one of the toggle buttons. */
export const toggle = `
  [part="base"] {
    gap: ${space(8)};
    padding: ${space(11)};
    border: 1px solid var(--cuttle-color-border);
    border-radius: var(--cuttle-radius-control);
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.75;
    letter-spacing: 0.02857em;
    text-transform: uppercase;
  }
  [data-size="small"] { padding: ${space(7)}; font-size: 0.8125rem; }
  [data-size="large"] { padding: ${space(15)}; font-size: 0.9375rem; }
  ${extraSmall({ side: 7 })}
  [data-place="middle"], [data-place="end"] { margin-inline-start: calc(-1 * var(--cuttle-border-width)); }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${tint("var(--cuttle-color-on-surface)", 4, UNDER)}; } }
  [data-selected] { background-color: ${ink("8%", UNDER)}; color: var(--cuttle-color-on-surface); }
  @media (hover: hover) { [data-selected]:not([data-disabled]):hover { background-color: ${ink("12%", UNDER)}; } }
  [data-disabled] { color: ${ink("30%")}; }
  ${rippleCss}
`;
/** For the group of them. */
export const toggleGroup = `[part="label"] { color: var(--cuttle-color-on-surface-muted); font-size: 1rem; }`;
/** For the avatar. */
export const avatar = `
  [part="base"] {
    --_size: 40px;
    background-color: var(--cuttle-intent);
    color: var(--cuttle-on-intent);
    font-size: 1.25rem;
  }
  [data-size="small"] { --_size: 24px; font-size: 0.75rem; }
  [data-size="large"] { --_size: 56px; font-size: 1.75rem; }
  [data-shape="square"] { border-radius: 4px; }
`;
/** For the skeleton. */
export const skeleton = `
  [part="base"] { animation: skeleton-pulse 2s ease-in-out 0.5s infinite; }
  [data-shape="text"] { border-radius: 4px / 6.7px; }
  [data-shape="box"] { border-radius: 4px; }
`;
