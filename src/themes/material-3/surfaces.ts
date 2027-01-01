/** From the tokens of `divider`, `sheet`, `filter-chip`, `segmented-button` and others. It has no accordion. */
import { chosenChip, ink, mix, space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { popover as olderPopover, skeleton as olderSkeleton } from "../material-2/surfaces.js";
import { surface } from "./popups.js";
import { rippleCss } from "./ripple-css.js";
import { LABEL_ROOM } from "../label-room.js";

const LOW = mix("var(--cuttle-color-surface-raised)", "40%", "var(--cuttle-color-surface)");
const body = "font-size: 0.875rem; line-height: 1.25rem; letter-spacing: 0;";

/** For the divider. */
export const divider = `[part="base"] { gap: ${space(16)}; ${body} }`;
/** For the accordion. */
export const accordion = `[part="base"] { overflow: hidden; border-radius: 12px; }`;
/** For a section of an accordion, made of a list item. */
export const accordionItem = `
  [part="base"] { background-color: ${LOW}; ${body} }
  :host(:not(:last-of-type)) [part="base"] { border-bottom: 1px solid var(--cuttle-color-border); }
  [part="trigger"] { gap: ${space(16)}; min-height: 56px; padding: ${space(8)} ${space(16)}; font-size: 1rem; line-height: 1.5rem; }
  @media (hover: hover) { [part="trigger"]:not(:disabled):hover { background-color: ${ink("8%")}; } }
  [part="trigger"]:disabled { opacity: 0.38; }
  [part="arrow"] { width: 24px; height: 24px; color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { padding: ${space(4)} ${space(16)} ${space(16)}; color: var(--cuttle-color-on-surface-muted); }
`;
/** For the popover: the rich tooltip. */
export const popover = `
  ${olderPopover}
  ${surface}
  [part="popup"] { padding: 0; border-radius: 12px; color: var(--cuttle-color-on-surface-muted); ${body} }
  [part="title"] { padding: ${space(12)} ${space(16)} 0; font-size: 0.875rem; font-weight: 500; line-height: 1.25rem; letter-spacing: 0; }
  [part="content"] { padding: ${space(12)} ${space(16)}; }
`;
/** For the drawer: the side sheet and the bottom sheet. */
export const drawer = `
  [part="base"] { --_width: 360px; }
  [part="panel"] { background-color: ${LOW}; box-shadow: var(--cuttle-shadow-1); ${body} color: var(--cuttle-color-on-surface-muted); }
  [data-side="start"] [part="panel"] { border-start-end-radius: 16px; border-end-end-radius: 16px; }
  [data-side="end"] [part="panel"] { border-start-start-radius: 16px; border-end-start-radius: 16px; }
  [data-side="top"] [part="panel"] { border-radius: 0 0 28px 28px; }
  [data-side="bottom"] [part="panel"] { border-radius: 28px 28px 0 0; }
  [part="header"] { padding: ${space(16)} ${space(24)}; }
  [part="title"] { color: var(--cuttle-color-on-surface); font-size: 1.375rem; font-weight: 400; line-height: 1.75rem; }
  [data-closable] [part="title"] { padding-inline-end: 40px; }
  [part="content"] { padding: 0 ${space(24)} ${space(24)}; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="content"] { padding-top: ${space(24)}; }
  ${LABEL_ROOM}
  [part="actions"] { gap: ${space(8)}; justify-content: flex-start; padding: ${space(16)} ${space(24)} ${space(24)}; border-top: 1px solid var(--cuttle-color-border); }
  [part="close"] { position: absolute; top: ${space(10)}; inset-inline-end: ${space(12)}; width: 40px; height: 40px; border-radius: 50%; font-size: 1.2rem; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${ink("8%")}; } }
  [data-state="open"] [part="scrim"] { animation: drawer-fade 300ms linear; }
  [data-state="open"] [part="panel"] { animation: drawer-slide 300ms var(--cuttle-easing); }
  [data-state="closing"] [part="scrim"] { animation: drawer-fade 200ms linear reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: drawer-slide 200ms var(--cuttle-easing) reverse forwards; }
  @media (prefers-reduced-motion: reduce) { [part="scrim"], [part="panel"] { animation: none !important; } }
`;
/** For the chip. */
export const chip = `
  [part="base"] { --_x: ${space(16)}; height: 32px; border: 1px solid transparent; border-radius: 8px; font-size: 0.875rem; font-weight: 500; line-height: 1.25rem; }
  [data-size="small"] { --_x: ${space(8)}; height: 24px; font-size: 0.75rem; }
  [data-size="large"] { --_x: ${space(20)}; height: 40px; }
  [part="action"] { gap: ${space(8)}; padding: 0 calc(var(--_x) - 1px); }
  ::slotted([slot="start"]), [part="mark"] { margin-inline-start: ${space(-8)}; }
  [data-size="small"] :is(::slotted([slot="start"]), [part="mark"]) { margin-inline-start: -2px; }
  [data-removable] [part="action"] { padding-inline-end: ${space(4)}; }
  [part="remove"] { margin-inline-end: 3px; }
  [data-size="small"] [part="remove"] { margin-inline-end: -1px; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-border-control); color: var(--cuttle-intent-text); }
  ${chosenChip}
  [data-selected][data-intent="neutral"] {
    border-color: transparent;
    background-color: var(--cuttle-color-secondary-soft);
    color: var(--cuttle-color-on-secondary-soft);
  }
  @media (hover: hover) {
    [data-selectable]:not([data-disabled]):hover [part="effects"], [part="remove"]:hover { background-color: ${mix("currentColor", "8%")}; }
  }
  [data-disabled] { opacity: 0.38; }
  ${rippleCss}
`;
/** For joined buttons: a split button has a small gap, and small corners inside. */
export const buttonGroup = `[part="base"] { gap: 2px; }`;
/** For one of the segments. */
export const toggle = `
  [part="base"] {
    gap: ${space(8)};
    height: 40px;
    padding: 0 ${space(16)};
    border: 1px solid var(--cuttle-border-control);
    border-radius: 99px;
    color: var(--cuttle-color-on-surface);
    font-size: 0.875rem;
    font-weight: 500;
  }
  [data-size="small"] { height: 32px; padding: 0 ${space(12)}; }
  [data-size="large"] { height: 48px; padding: 0 ${space(20)}; font-size: 1rem; }
  ${extraSmall({ side: 9 })}
  [data-place="middle"], [data-place="end"] { margin-inline-start: calc(-1 * var(--cuttle-border-width)); }
  ::slotted(svg) { width: 18px; height: 18px; }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover [part="effects"] { background-color: ${mix("currentColor", "8%")}; } }
  [data-selected] { background-color: var(--cuttle-color-secondary-soft); color: var(--cuttle-color-on-secondary-soft); }
  [data-disabled] { border-color: ${ink("12%")}; color: ${ink("38%")}; }
  ${rippleCss}
`;
/** For the group of them. */
export const toggleGroup = `[part="label"] { color: var(--cuttle-color-on-surface-muted); font-size: 0.875rem; }`;
/** For the avatar. */
export const avatar = `
  [part="base"] {
    --_size: 40px;
    background-color: var(--cuttle-intent-soft);
    color: var(--cuttle-on-intent-soft);
    font-size: 1rem;
    font-weight: 500;
  }
  [data-intent="neutral"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-size="small"] { --_size: 24px; font-size: 0.6875rem; }
  [data-size="large"] { --_size: 56px; font-size: 1.5rem; font-weight: 400; }
  [data-shape="square"] { border-radius: 8px; }
`;
/** For the skeleton. */
export const skeleton = `${olderSkeleton} [data-shape="box"] { border-radius: 12px; }`;
