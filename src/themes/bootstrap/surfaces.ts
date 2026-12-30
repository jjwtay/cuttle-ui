/** From `hr`, `accordion`, `popover`, `offcanvas`, `btn-group` and `placeholder`. It has no chip or avatar. */
import { UNDER } from "../../internal/bar-variables.js";
import { chosenChip, ink, mix, space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { surface } from "./popups.js";

const LINE = "var(--cuttle-border-width) solid var(--cuttle-color-border)";
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.5;";

/** For the divider. */
export const divider = `[part="base"] { gap: ${space(12)}; ${text} }`;
/** For the accordion: the sections do it. */
export const accordion = "";
/** For a section of an accordion. */
export const accordionItem = `
  [part="base"] { --_first: 0px; --_last: 0px; overflow: hidden; border: ${LINE}; background-color: var(--cuttle-color-surface); ${text} }
  :host(:not(:first-of-type)) [part="base"] { border-top: 0; }
  :host(:first-of-type) [part="base"] { --_first: 6px; }
  :host(:last-of-type) [part="base"] { --_last: 6px; }
  [part="base"] { border-radius: var(--_first) var(--_first) var(--_last) var(--_last); }
  [part="trigger"] { gap: ${space(12)}; padding: ${space(16)} ${space(20)}; line-height: 1.25; transition: background-color 150ms ease-in-out; }
  [data-open] [part="trigger"] {
    background-color: var(--cuttle-color-primary-soft);
    box-shadow: inset 0 -1px var(--cuttle-color-border);
    color: var(--cuttle-color-on-primary-soft);
  }
  [part="trigger"]:disabled { opacity: 0.5; }
  [part="content"] { padding: ${space(16)} ${space(20)}; }
`;
/** For the popover. */
export const popover = `
  ${surface}
  [part="popup"] { --_gap: 8px; max-width: min(276px, 100vw - 16px); padding: 0; border-radius: 8px; box-shadow: none; font-size: 0.875rem; line-height: 1.5; }
  [part="title"] { padding: ${space(8)} ${space(16)}; border-bottom: ${LINE}; border-radius: 7px 7px 0 0; background-color: ${ink("8%", "var(--cuttle-color-surface)")}; font-size: 1rem; font-weight: 500; line-height: 1.2; }
  [part="content"] { padding: ${space(16)}; }
  [part="arrow"] { display: block; border: 0 solid var(--cuttle-color-border); }
  [data-side="bottom"] [part="arrow"] { border-width: 1px 0 0 1px; }
  [data-side="top"] [part="arrow"] { border-width: 0 1px 1px 0; }
  [data-side="left"] [part="arrow"] { border-width: 1px 1px 0 0; }
  [data-side="right"] [part="arrow"] { border-width: 0 0 1px 1px; }
  [data-side="bottom"][data-has-title] [part="arrow"] { background-color: ${ink("8%", "var(--cuttle-color-surface)")}; }
`;
/** For the drawer: `offcanvas`. */
export const drawer = `
  [part="base"] { --_width: 400px; }
  [part="panel"] { border: 0 solid var(--cuttle-color-border); box-shadow: var(--cuttle-shadow-2); ${text} }
  [data-side="start"] [part="panel"] { border-inline-end-width: 1px; }
  [data-side="end"] [part="panel"] { border-inline-start-width: 1px; }
  [data-side="top"] [part="panel"] { border-bottom-width: 1px; }
  [data-side="bottom"] [part="panel"] { border-top-width: 1px; }
  [part="header"] { display: grid; grid-template-columns: 1fr auto; align-items: center; padding: ${space(16)}; }
  [part="title"] { font-size: 1.25rem; font-weight: 500; line-height: 1.5; }
  [part="description"] { grid-row: 2; color: var(--cuttle-color-on-surface-muted); }
  [part="close"] { grid-column: 2; grid-row: 1; padding: ${space(4)}; border-radius: 6px; color: ${ink("60%")}; font-size: 1.1rem; }
  @media (hover: hover) { [part="close"]:hover { color: var(--cuttle-color-on-surface); } }
  [part="content"] { padding: ${space(16)}; }
  [part="actions"] { gap: ${space(8)}; padding: ${space(16)}; }
  [data-state="open"] [part="scrim"] { animation: drawer-fade 300ms linear; }
  [data-state="open"] [part="panel"] { animation: drawer-slide 300ms ease-in-out; }
  [data-state="closing"] [part="scrim"] { animation: drawer-fade 300ms linear reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: drawer-slide 300ms ease-in-out reverse forwards; }
  @media (prefers-reduced-motion: reduce) { [part="scrim"], [part="panel"] { animation: none !important; } }
`;
/** For the chip, made of the badge and the button. */
export const chip = `
  [part="base"] { --_x: ${space(10)}; min-height: 32px; border: 1px solid transparent; border-radius: 6px; font-size: 0.875rem; line-height: 1.5; }
  [data-size="small"] { --_x: ${space(7)}; min-height: 26px; border-radius: 4px; font-size: 0.75rem; }
  [data-size="large"] { --_x: ${space(14)}; min-height: 40px; border-radius: 8px; font-size: 1rem; }
  [part="action"] { gap: ${space(6)}; padding: 0 var(--_x); }
  [data-removable] [part="action"] { padding-inline-end: ${space(4)}; }
  [part="remove"] { margin-inline-end: 3px; border-radius: 4px; }
  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-intent-text); color: var(--cuttle-intent-text); }
  ${chosenChip}
  @media (hover: hover) {
    [data-selectable]:not([data-disabled]):hover [part="effects"], [part="remove"]:hover { background-color: ${mix("currentColor", "10%")}; }
  }
  [data-disabled] { opacity: 0.65; }
`;
/** For joined buttons: the buttons do it. */
export const buttonGroup = "";
/** For one of the toggle buttons: `btn-check` with an outline button. */
export const toggle = `
  [part="base"] {
    gap: 0.5em;
    padding: ${space(6)} ${space(12)};
    border: 1px solid var(--cuttle-color-primary-text);
    border-radius: 6px;
    color: var(--cuttle-color-primary-text);
    ${text}
    transition: color 150ms, background-color 150ms;
  }
  [data-size="small"] { padding: ${space(4)} ${space(8)}; border-radius: 4px; font-size: 0.875rem; }
  [data-size="large"] { padding: ${space(8)} ${space(16)}; border-radius: 8px; font-size: 1.25rem; }
  ${extraSmall({ side: 7 })}
  [data-place="middle"], [data-place="end"] { margin-inline-start: calc(-1 * var(--cuttle-border-width)); }
  @media (hover: hover) { [part="base"]:not([data-disabled], [data-selected]):hover { background-color: ${mix("var(--cuttle-color-primary-text)", "10%", UNDER)}; } }
  [data-selected] { border-color: var(--cuttle-color-primary); background-color: var(--cuttle-color-primary); color: var(--cuttle-color-on-primary); }
  :is([data-place="middle"], [data-place="end"])[data-selected]:not([data-stacked]) { border-inline-start-color: ${mix("var(--cuttle-color-on-primary)", "40%", "var(--cuttle-color-primary)")}; }
  [data-disabled] { opacity: 0.65; }
  @media (prefers-reduced-motion: reduce) { [part="base"] { transition: none; } }
`;
/** For the group of them. */
export const toggleGroup = `[part="label"] { margin-bottom: ${space(8)}; line-height: 1.5; } [part="help"] { font-size: 0.875em; }`;
/** For the avatar. */
export const avatar = `
  [part="base"] { --_size: 40px; background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); font-size: 1rem; font-weight: 500; }
  [data-intent="neutral"] { background-color: ${ink("10%", "var(--cuttle-color-surface)")}; color: var(--cuttle-color-on-surface); }
  [data-size="small"] { --_size: 24px; font-size: 0.6875rem; }
  [data-size="large"] { --_size: 56px; font-size: 1.25rem; }
  [data-shape="square"] { border-radius: 6px; }
`;
/** For the skeleton: `placeholder`. */
export const skeleton = `
  [part="base"] { background-color: ${ink("20%")}; animation: skeleton-pulse 2s ease-in-out infinite; }
  [data-shape="box"] { border-radius: 6px; }
`;
