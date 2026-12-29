/** From the styles of its divider, accordion, popover, drawer, tag, toggle button, avatar and skeleton. */
import { chosenChip, ink, mix } from "../../internal/css.js";
import { surface } from "./popups.js";

const HOVER = "var(--cuttle-color-neutral-hover)";
const SURFACE = "var(--cuttle-color-surface)";
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.25rem;";

/** For the divider. */
export const divider = `[part="base"] { gap: 12px; font-size: 0.75rem; line-height: 1rem; }`;
/** For the accordion: the sections do it. */
export const accordion = "";
/** For a section of an accordion. Its arrow is at the start, and points at the title while closed. */
export const accordionItem = `
  [part="base"] { ${text} }
  [part="trigger"] { gap: 8px; min-height: 44px; padding: 0 12px 0 10px; border-radius: var(--cuttle-radius-control); }
  [part="trigger"]:disabled { color: ${ink("30%")}; }
  [part="arrow"] { order: -1; width: 20px; height: 20px; rotate: -90deg; }
  [part="arrow"]:dir(rtl) { rotate: 90deg; }
  [data-open] [part="arrow"] { rotate: 0deg; }
  [part="content"] { padding: 0 12px; }
`;
/** For the popover. */
export const popover = `
  ${surface}
  [part="popup"] { gap: 8px; padding: 16px; ${text} }
  /* Room for the focus ring of what is at the edge. */
  [part="content"] { margin: -4px; padding: 4px; }
  [part="title"] { font-size: 1rem; font-weight: var(--cuttle-font-weight-strong); line-height: 1.375rem; }
`;
/** For the drawer. */
export const drawer = `
  [part="panel"] { box-shadow: var(--cuttle-shadow-4); ${text} }
  [part="header"] { padding: 24px 24px 8px; }
  [part="title"] { padding-inline-end: 32px; font-size: 1.25rem; font-weight: var(--cuttle-font-weight-strong); line-height: 1.75rem; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { padding: 0 24px 24px; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="content"] { padding-top: 24px; }
  [part="actions"] { gap: 8px; justify-content: flex-start; padding: 16px 24px 24px; }
  [part="close"] { position: absolute; top: 24px; inset-inline-end: 20px; width: 28px; height: 28px; border-radius: 4px; font-size: 1rem; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${HOVER}; } }
  [data-state="open"] [part="scrim"] { animation: drawer-fade 250ms linear; }
  [data-state="open"] [part="panel"] { animation: drawer-slide 250ms cubic-bezier(0, 0, 0, 1); }
  [data-state="closing"] [part="scrim"] { animation: drawer-fade 200ms linear reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: drawer-slide 200ms cubic-bezier(0, 0, 0, 1) reverse forwards; }
  @media (prefers-reduced-motion: reduce) { [part="scrim"], [part="panel"] { animation: none !important; } }
`;
/** For the chip: the tag. */
export const chip = `
  [part="base"] { --_x: 7px; height: 32px; border: 1px solid transparent; border-radius: var(--cuttle-radius-control); ${text} }
  [data-size="small"] { --_x: 5px; height: 24px; font-size: 0.75rem; }
  [data-size="large"] { --_x: 11px; height: 40px; font-size: 1rem; }
  [part="action"] { gap: 4px; padding: 0 var(--_x); }
  ::slotted(svg), [part="mark"] { width: 20px; height: 20px; }
  [data-size="small"] [part="mark"] { width: 16px; height: 16px; }
  [data-removable] [part="action"] { padding-inline-end: 2px; }
  [part="remove"] { margin-inline-end: 3px; border-radius: 4px; }
  [data-size="small"] [part="remove"] { margin-inline-end: -1px; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="solid"][data-intent="neutral"]:not([data-selected]) { background-color: ${ink("6%", SURFACE)}; }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-color-border); color: var(--cuttle-intent-text); }
  ${chosenChip}
  @media (hover: hover) {
    [data-selectable]:not([data-disabled]):hover [part="effects"], [part="remove"]:hover { background-color: ${mix("currentColor", "6%")}; }
  }
  [data-disabled] { border-color: ${ink("14%")}; background-color: ${ink("7%")}; color: ${ink("30%")}; }
`;
/** For joined buttons: the buttons do it. */
export const buttonGroup = "";
/** For one of the toggle buttons. */
export const toggle = `
  [part="base"] {
    gap: 6px;
    min-height: 32px;
    padding: 5px 11px;
    border: 1px solid var(--cuttle-color-border);
    border-radius: var(--cuttle-radius-control);
    font-weight: var(--cuttle-font-weight-strong);
    ${text}
  }
  [data-size="small"] { min-height: 24px; padding: 3px 7px; font-size: 0.75rem; font-weight: 400; line-height: 1rem; }
  [data-size="large"] { min-height: 40px; padding: 8px 15px; font-size: 1rem; line-height: 1.375rem; }
  [data-place="middle"], [data-place="end"] { margin-inline-start: calc(-1 * var(--cuttle-border-width)); }
  ::slotted(svg) { width: 20px; height: 20px; }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${HOVER}; } }
  [data-selected] { background-color: ${ink("9%", SURFACE)}; box-shadow: inset 0 -2px var(--cuttle-color-primary-text); }
  [data-disabled] { border-color: ${ink("14%")}; color: ${ink("30%")}; }
  [data-disabled][data-selected] { box-shadow: none; }
`;
/** For the group of them. */
export const toggleGroup = `[part="label"] { margin-bottom: 4px; }`;
/** For the avatar. */
export const avatar = `
  [part="base"] {
    --_size: 32px;
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-on-intent-soft);
    font-size: var(--cuttle-font-size-md);
    font-weight: var(--cuttle-font-weight-strong);
  }
  [data-intent="neutral"] { background-color: ${ink("10%", SURFACE)}; }
  [data-size="small"] { --_size: 24px; font-size: 0.625rem; }
  [data-size="large"] { --_size: 48px; font-size: 1rem; }
  [data-shape="square"] { border-radius: 4px; }
`;
/** For the skeleton: a wave goes over it. */
export const skeleton = `
  [part="base"] { position: relative; overflow: hidden; border-radius: 4px; background-color: ${ink("10%")}; }
  [data-shape="circle"] { border-radius: 50%; }
  [part="base"]::after {
    position: absolute;
    inset: 0;
    background: linear-gradient(to right, transparent, ${mix(SURFACE, "70%")}, transparent);
    content: "";
    translate: -100%;
    animation: wave 3s ease-in-out infinite;
  }
  @keyframes wave { to { translate: 100%; } }
`;
