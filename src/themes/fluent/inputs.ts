/** From the styles of its slider and its calendar. It has no file field. */
import { dateShortcutCss } from "../date-shortcut.js";
import { ink, space, strong } from "../../internal/css.js";
import { colorPanelCss, colorPickerCss } from "../color.js";
import { timeCss } from "../time.js";
import { field } from "./forms.js";
import { surface } from "./popups.js";

const HOVER = "var(--cuttle-color-neutral-hover)";
const chosen = (selector: string): string => `
  ${strong(selector)} { background-color: var(--cuttle-color-primary); }
  ${selector} { color: var(--cuttle-color-on-primary); }
`;

/** For the slider. The handle has a ring in the color of the page. */
export const slider = `
  [part="base"] { --_ring: 4px; line-height: 1.25rem; }
  [data-size="small"] { --_thumb: 16px; --_track: 2px; --_ring: 3px; }
  [data-size="large"] { --_thumb: 24px; --_track: 6px; --_ring: 5px; }
  [part="header"] { padding: 2px 0 ${space(4)}; }
  [part="track"] { background-color: var(--cuttle-border-control); }
  [part~="thumb"] {
    border: 1px solid var(--cuttle-border-control);
    box-shadow: inset 0 0 0 var(--_ring) var(--cuttle-color-surface);
  }
  [part="effects"] { display: none; }
  [data-disabled] { color: ${ink("30%")}; }
  [data-disabled] [part="track"] { background-color: ${ink("12%", "var(--cuttle-color-surface)")}; }
  [data-disabled] :is([part="fill"], [part~="thumb"]) { background-color: ${ink("30%", "var(--cuttle-color-surface)")}; }
  [data-disabled] [part~="thumb"] { border-color: ${ink("20%", "var(--cuttle-color-surface)")}; }
`;
/** For the file field. */
export const fileField = `${field} [part="browse"] { font-weight: var(--cuttle-font-weight-strong); }`;
const picker = `
  ${field}
  ${surface}
  [part="toggle"] { margin-inline-end: ${space(-4)}; }
  [part="toggle-icon"] { width: 20px; height: 20px; }
`;
/** For the calendar. */
export const calendar = `
  [part="base"] { --_cell: 32px; padding: ${space(8)}; }
  [part="title"] { padding: ${space(4)} ${space(8)}; border-radius: 4px; font-weight: var(--cuttle-font-weight-strong); }
  [part~="step"], [part~="day"], [part~="year"] { border-radius: 4px; }
  [part="weekday"] { color: var(--cuttle-color-on-surface); font-size: 0.875rem; }
  @media (hover: hover) { :is([part="title"], [part~="step"], [part~="day"], [part~="year"]):not(:disabled):hover { background-color: ${HOVER}; } }
  [data-selected] { color: var(--cuttle-color-on-primary-soft); }
  ${strong("[data-selected]")} { background-color: var(--cuttle-color-primary-soft); }
  /* The band of a period has the usual color of a chosen day. */
  ${chosen("[data-edge]")}
  ${chosen("[data-today]")}
  ${chosen("[data-today][data-selected]")}
  [data-today] { border-radius: 50%; font-weight: var(--cuttle-font-weight-strong); }
  [data-today][data-selected] { box-shadow: 0 0 0 2px var(--cuttle-color-surface-raised), 0 0 0 3px var(--cuttle-color-primary-text); }
  button:disabled { color: ${ink("30%")}; }
`;
/** For the date picker. */
export const datePicker = picker;
/** For the time picker. */
export const timePicker = `
  ${picker}
  ${timeCss(HOVER)}
`;
/** For the date and time picker. */
export const dateTimePicker = timePicker;
/** For the date range picker. */
export const dateRangePicker = datePicker;
/** For a shortcut in it. */
export const dateShortcut = dateShortcutCss({ radius: "4px", padding: `${space(6)} ${space(8)}` });
/** For the color panel. */
export const colorPanel = colorPanelCss({ swatch: "4px", shade: "4px", sample: "4px" });
/** For the color picker. */
export const colorPicker = `${picker} ${colorPickerCss}`;
