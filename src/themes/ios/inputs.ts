/** The slider, the calendar and the pickers, from Apple's guidelines and from Framework7. */
import { ink, space, strong } from "../../internal/css.js";
import { dateShortcutCss } from "../date-shortcut.js";
import { colorPanelCss, colorPickerCss } from "../color.js";
import { timeCss } from "../time.js";
import { field } from "./forms.js";
import { surface } from "./popups.js";

const HOVER = ink("calc(6% * var(--cuttle-color-tint-scale))");
const LINK = "var(--cuttle-color-primary-text)";
const chosen = (selector: string): string => `
  ${strong(selector)} { background-color: var(--cuttle-color-primary); }
  ${selector} { color: var(--cuttle-color-on-primary); }
`;

/** For the slider. Its handle is a wide white capsule, with an edge of 3:1. */
export const slider = `
  [part="base"] { --_thumb: 38px; --_tall: 24px; --_track: 6px; line-height: 1.375rem; }
  [data-size="small"] { --_thumb: 30px; --_tall: 19px; --_track: 4px; }
  [data-size="large"] { --_thumb: 48px; --_tall: 30px; --_track: 8px; }
  [part="header"] { padding: 0 0 ${space(4)}; }
  [part="value"] { color: var(--cuttle-color-on-surface-muted); }
  [part="track"] { background-color: ${ink("calc(12% * var(--cuttle-color-tint-scale))")}; }
  [part="fill"] { background-color: var(--cuttle-intent); }
  [part~="thumb"] {
    height: var(--_tall);
    border: 1px solid var(--cuttle-border-control);
    border-radius: 99px;
    background-color: white;
    box-shadow: var(--cuttle-shadow-2);
    transition: scale var(--cuttle-duration-fast) var(--cuttle-easing);
  }
  [part="base"]:not([data-disabled]) [part~="thumb"]:has(input:active) { scale: 1.2; }
  [part="effects"] { display: none; }
  [part="help"] { font-size: 0.8125rem; line-height: 1.125rem; }
  [data-disabled] { color: ${ink("30%")}; }
  [data-disabled] [part="control"] { opacity: 0.45; }
  @media (prefers-reduced-motion: reduce) { [part~="thumb"] { transition: none; } }
`;
/** For the file field. */
export const fileField = `${field} [part="base"]:not([data-disabled]) [part="browse"] { color: ${LINK}; }`;
const picker = `
  ${field}
  ${surface}
  [part="toggle"] { min-width: 32px; min-height: 32px; margin-inline-end: ${space(-8)}; border-radius: 50%; }
  [part="toggle-icon"] { width: 22px; height: 22px; }
`;
/** For the calendar. A chosen day is quiet, and today is solid when it is chosen, as in iOS. */
export const calendar = `
  [part="base"] { --_cell: min(44px, (100vw - 44px) / 7); padding: ${space(8)}; line-height: 1.375rem; }
  [part="title"] { padding: ${space(8)} ${space(12)}; border-radius: 99px; font-weight: var(--cuttle-font-weight-strong); }
  :is([part~="step"], [part="arrow"]) { color: ${LINK}; }
  [part~="step"] { border-radius: 50%; }
  [part~="step"] .icon { width: 24px; height: 24px; }
  [part="weekday"] { height: 32px; font-size: 0.8125rem; font-weight: var(--cuttle-font-weight-strong); }
  [part~="year"] { height: 40px; }
  @media (hover: hover) { :is([part="title"], [part~="step"], [part~="day"], [part~="year"]):not(:disabled):hover { background-color: ${HOVER}; } }
  [data-today] { color: ${LINK}; font-weight: var(--cuttle-font-weight-strong); }
  [data-selected] { color: var(--cuttle-color-on-primary-soft); font-weight: var(--cuttle-font-weight-strong); }
  ${strong("[data-selected]")} { background-color: var(--cuttle-color-primary-soft); }
  ${chosen("[data-edge]")}
  ${chosen("[data-today][data-selected]")}
  button:disabled { color: ${ink("30%")}; }
`;
/** For the date picker. */
export const datePicker = `${picker} [part="popup"] { padding: ${space(4)}; }`;
/** For the time picker. Its corners are those of the other themes, because many choices are small. */
export const timePicker = `
  ${picker}
  ${timeCss(HOVER)}
`;
/** For the date and time picker. */
export const dateTimePicker = timePicker;
/** For the date range picker. */
export const dateRangePicker = datePicker;
/** For a shortcut in it. */
export const dateShortcut = dateShortcutCss({
  radius: "99px",
  padding: `${space(8)} ${space(14)}`,
});
/** For the color panel. */
export const colorPanel = colorPanelCss({ swatch: "50%", shade: "99px", sample: "50%" });
/** For the color picker. */
export const colorPicker = `${picker} ${colorPickerCss}`;
