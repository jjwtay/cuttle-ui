/** From `separator.tsx`, `accordion.tsx`, `popover.tsx`, `sheet.tsx`, `toggle.tsx`, `avatar.tsx` and others. */
import { UNDER } from "../../internal/bar-variables.js";
import { chosenChip, ink, mix, space, strong, tint } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { surface } from "./popups.js";

const text = "font-size: var(--cuttle-font-size-md); line-height: 1.25rem;";

/** For the divider. */
export const divider = `[part="base"] { gap: ${space(8)}; font-size: 0.75rem; line-height: 1rem; }`;
/** For the accordion: the sections do it. */
export const accordion = "";
/** For a section of an accordion. */
export const accordionItem = `
  :host(:not(:last-of-type)) [part="base"] { border-bottom: 1px solid var(--cuttle-color-border); }
  [part="base"] { ${text} }
  [part="trigger"] { gap: ${space(16)}; padding: ${space(16)} 0; border-radius: 8px; font-weight: var(--cuttle-font-weight-strong); }
  @media (hover: hover) { [part="trigger"]:enabled:hover [part="title"] { text-decoration: underline; } }
  [part="trigger"]:disabled { opacity: 0.5; }
  [part="arrow"] { width: 16px; height: 16px; color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { padding-bottom: ${space(16)}; }
`;
/** For the popover. */
export const popover = `
  ${surface}
  [part="popup"] { width: 288px; max-width: calc(100vw - 16px); gap: ${space(4)}; padding: ${space(15)}; ${text} }
  /* Room for the focus ring of what is at the edge. */
  [part="content"] { margin: ${space(-4)}; padding: ${space(4)}; }
  [part="title"] { font-weight: var(--cuttle-font-weight-strong); }
  [data-has-title] [part="content"] { color: var(--cuttle-color-on-surface-muted); }
`;
/** For the drawer: the sheet. */
export const drawer = `
  [part="base"] { --_width: 384px; }
  [part="panel"] { gap: ${space(16)}; border: 0 solid var(--cuttle-color-border); background-color: var(--cuttle-color-surface); box-shadow: var(--cuttle-shadow-4); ${text} }
  [data-side="start"] [part="panel"] { border-inline-end-width: 1px; }
  [data-side="end"] [part="panel"] { border-inline-start-width: 1px; }
  [data-side="top"] [part="panel"] { border-bottom-width: 1px; }
  [data-side="bottom"] [part="panel"] { border-top-width: 1px; }
  [part="header"] { display: flex; flex-direction: column; gap: ${space(6)}; padding: ${space(16)} ${space(16)} 0; }
  [part="title"] { padding-inline-end: 24px; font-size: 1rem; font-weight: 600; line-height: 1.5rem; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { padding: 0 ${space(16)} ${space(16)}; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="content"] { padding-top: ${space(16)}; }
  [part="actions"] { gap: ${space(8)}; padding: 0 ${space(16)} ${space(16)}; }
  [part="close"] { position: absolute; top: ${space(12)}; inset-inline-end: ${space(12)}; border-radius: 2px; color: ${ink("70%")}; font-size: 0.8rem; }
  @media (hover: hover) { [part="close"]:hover { color: var(--cuttle-color-on-surface); } }
  [data-state="open"] [part="scrim"] { animation: drawer-fade 400ms linear; }
  [data-state="open"] [part="panel"] { animation: drawer-slide 400ms ease-in-out; }
  [data-state="closing"] [part="scrim"] { animation: drawer-fade 250ms linear reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: drawer-slide 250ms ease-in-out reverse forwards; }
  @media (prefers-reduced-motion: reduce) { [part="scrim"], [part="panel"] { animation: none !important; } }
`;
/** For the chip, made of the badge and the toggle. */
export const chip = `
  [part="base"] { --_x: ${space(11)}; min-height: 32px; border: 1px solid transparent; border-radius: 99px; font-weight: var(--cuttle-font-weight-strong); ${text} }
  [data-size="small"] { --_x: ${space(8)}; min-height: 26px; font-size: 0.75rem; }
  [data-size="large"] { --_x: ${space(14)}; min-height: 40px; }
  [part="action"] { gap: ${space(6)}; padding: 0 var(--_x); }
  ::slotted(svg), [part="mark"] { width: 16px; height: 16px; }
  ::slotted([slot="start"]), [part="mark"] { margin-inline-start: ${space(-4)}; }
  [data-removable] [part="action"] { padding-inline-end: 2px; }
  [part="remove"] { margin-inline-end: 3px; font-size: 0.75rem; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-color-border); color: var(--cuttle-intent-text); }
  ${chosenChip}
  @media (hover: hover) {
    [data-selectable]:not([data-disabled]):hover [part="effects"], [part="remove"]:hover { background-color: ${mix("currentColor", "8%")}; }
  }
  [data-disabled] { opacity: 0.5; }
`;
/** For joined buttons: the buttons do it. */
export const buttonGroup = "";
/** For one of the toggle buttons: the variant `outline`. */
export const toggle = `
  [part="base"] {
    gap: ${space(8)};
    height: 36px;
    padding: 0 ${space(11)};
    border: 1px solid var(--cuttle-color-border);
    border-radius: var(--cuttle-radius-control);
    font-size: var(--cuttle-font-size-md);
    font-weight: var(--cuttle-font-weight-strong);
    transition: background-color 150ms;
  }
  [data-size="small"] { height: 32px; padding: 0 ${space(9)}; }
  [data-size="large"] { height: 40px; padding: 0 ${space(13)}; }
  ${extraSmall({ side: 7, icon: 12 })}
  [data-place="middle"], [data-place="end"] { margin-inline-start: calc(-1 * var(--cuttle-border-width)); }
  ::slotted(svg) { width: 16px; height: 16px; }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${tint("var(--cuttle-color-on-surface)", 4, UNDER)}; } }
  [data-selected] { color: var(--cuttle-color-on-neutral); }
  ${strong("[data-selected]")} { background-color: var(--cuttle-color-neutral); }
  :host(:focus-visible) [part="base"] { border-color: var(--cuttle-focus); }
  [data-disabled] { opacity: 0.5; }
  @media (prefers-reduced-motion: reduce) { [part="base"] { transition: none; } }
`;
/** For the group of them. */
export const toggleGroup = `
  [part="items"] { border-radius: var(--cuttle-radius-control); box-shadow: var(--cuttle-shadow-1); }
  [part="label"] { margin-bottom: ${space(12)}; font-weight: var(--cuttle-font-weight-strong); }
  [part="help"] { margin-top: ${space(12)}; font-size: var(--cuttle-font-size-md); }
`;
/** For the avatar. */
export const avatar = `
  [part="base"] { --_size: 32px; background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); font-size: 0.875rem; }
  [data-size="small"] { --_size: 24px; font-size: 0.6875rem; }
  [data-size="large"] { --_size: 40px; }
  [data-shape="square"] { border-radius: 8px; }
`;
/** For the skeleton. */
export const skeleton = `
  [part="base"] { border-radius: 8px; background-color: var(--cuttle-color-neutral); animation: skeleton-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
  [data-shape="circle"] { border-radius: 50%; }
`;
