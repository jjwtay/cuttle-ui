/** From `form-range` and the file input. The calendar and the lists of times are made of its other parts. */
import { dateShortcutCss } from "../date-shortcut.js";
import { ink, space, strong } from "../../internal/css.js";
import { colorPanelCss, colorPickerCss } from "../color.js";
import { timeCss } from "../time.js";
import { field } from "./forms.js";
import { surface } from "./popups.js";

const HOVER = ink("6%");
const chosen = (selector: string): string => `
  ${strong(selector)} { background-color: var(--cuttle-color-primary); }
  ${selector} { color: var(--cuttle-color-on-primary); }
`;

/** For the slider. Only a range shows what is between its handles. */
export const slider = `
  [part="base"] { --_thumb: 16px; --_track: 8px; font-size: 1rem; }
  [data-size="small"] { --_thumb: 12px; --_track: 6px; font-size: 0.875rem; }
  [data-size="large"] { --_thumb: 22px; --_track: 10px; font-size: 1.25rem; }
  [part="track"] { background-color: ${ink("10%", "var(--cuttle-color-surface)")}; }
  [part="base"]:not([data-range]) [part="fill"] { display: none; }
  [part~="thumb"] { background-color: var(--cuttle-intent); }
  [part="fill"] { background-color: var(--cuttle-intent); }
  [part="effects"] { display: none; }
  [part="help"] { font-size: 0.875rem; }
  [data-disabled] :is([part~="thumb"], [part="fill"]) { background-color: ${ink("50%", "var(--cuttle-color-surface)")}; }
  [data-disabled] { color: ${ink("50%")}; }
`;
/** For the file field. */
export const fileField = `
  ${field}
  [part="control"] { overflow: hidden; }
  [part="base"]:not([data-has-start]) [part="control"] { padding-inline-start: 0; }
  [part="browse"] {
    margin-block: calc(-1 * var(--_y));
    padding: var(--_y) var(--_x);
    border-inline-end: 1px solid var(--cuttle-border-control);
    background-color: ${ink("4%", "var(--cuttle-color-surface)")};
  }
  @media (hover: hover) { [part~="input"]:enabled:hover [part="browse"] { background-color: ${ink("8%", "var(--cuttle-color-surface)")}; } }
`;
const picker = `${field} ${surface}`;
/** For the calendar. */
export const calendar = `
  [part="base"] { padding: ${space(4)} ${space(12)}; font-size: 0.9375rem; }
  [part="title"] { padding: ${space(4)} ${space(8)}; border-radius: 6px; font-weight: 500; }
  [part~="step"], [part~="day"], [part~="year"] { border-radius: 6px; }
  [part="weekday"] { font-weight: 500; }
  @media (hover: hover) { :is([part="title"], [part~="step"], [part~="day"], [part~="year"]):not(:disabled):hover { background-color: ${HOVER}; } }
  [data-today] { box-shadow: inset 0 0 0 1px var(--cuttle-color-primary-text); }
  ${chosen("[data-selected]")}
  button:disabled { opacity: 0.5; }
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
export const dateShortcut = dateShortcutCss({ radius: "6px", padding: `${space(4)} ${space(12)}` });
/** For the color panel. */
export const colorPanel = colorPanelCss({ swatch: "4px", shade: "6px", sample: "6px" });
/** For the color picker. */
export const colorPicker = `${picker} ${colorPickerCss}`;
