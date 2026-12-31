/** From `Slider.js` of Material UI, and the date and time pickers of MUI X. */
import { dateShortcutCss } from "../date-shortcut.js";
import { ink, mix, space, strong } from "../../internal/css.js";
import { colorPanelCss, colorPickerCss } from "../color.js";
import { timeCss } from "../time.js";
import { field } from "./forms.js";
import { paper } from "./popups.js";
import { rippleCss } from "./ripple-css.js";

/** For the slider. */
export const slider = `
  [part="base"] { font-size: 1rem; line-height: 1.5; letter-spacing: 0.00938em; }
  [data-size="small"] { --_thumb: 12px; --_track: 2px; }
  [data-size="large"] { --_thumb: 28px; --_track: 6px; }
  [part="track"] { background-color: ${mix("var(--cuttle-intent-text)", "38%", "var(--cuttle-color-surface)")}; }
  [part~="thumb"] { box-shadow: var(--cuttle-shadow-1); }
  @media (hover: hover) {
    [part="base"]:not([data-disabled]) [part~="thumb"]:hover [part="effects"] { background-color: ${mix("currentColor", "16%")}; }
  }
  [part="base"]:not([data-disabled]) [part~="thumb"]:has(input:focus-visible) [part="effects"] { background-color: ${mix("currentColor", "16%")}; }
  [data-disabled] { color: ${ink("38%")}; }
  [data-disabled] :is([part="fill"], [part~="thumb"]) { background-color: ${ink("38%", "var(--cuttle-color-surface)")}; box-shadow: none; }
  [data-disabled] [part="track"] { background-color: ${ink("14%", "var(--cuttle-color-surface)")}; }
  [data-invalid] [part="help"] { color: var(--cuttle-color-danger-text); }
  [part="help"] { line-height: 1.66; letter-spacing: 0.03333em; }
`;
/** For the file field: the outlined field, with the text of a button in it. */
export const fileField = `
  ${field}
  [part="browse"] {
    color: var(--cuttle-color-primary-text);
    font-size: 0.875rem;
    font-weight: 500;
    letter-spacing: 0.02857em;
    text-transform: uppercase;
  }
  [data-disabled] [part="browse"] { color: inherit; }
`;
const picker = `
  ${field}
  ${paper}
  [part="toggle"] { margin-inline-end: ${space(-4)}; border-radius: 50%; }
`;
/** For the calendar. */
export const calendar = `
  [part="base"] { padding: ${space(8)} ${space(16)}; }
  [part="header"] { margin-bottom: ${space(4)}; }
  [part="title"] { padding: ${space(4)} ${space(8)}; border-radius: 4px; font-size: 1rem; font-weight: 500; }
  [part~="step"] { border-radius: 50%; color: var(--cuttle-color-on-surface-muted); }
  [part~="day"] { font-size: 0.75rem; letter-spacing: 0.03333em; }
  @media (hover: hover) {
    :is([part~="step"], [part~="day"], [part~="year"]):not(:disabled):hover { background-color: ${mix("var(--cuttle-color-primary-text)", "8%")}; }
  }
  [data-today] { box-shadow: inset 0 0 0 1px var(--cuttle-color-on-surface-muted); }
  [data-selected] { box-shadow: none; color: var(--cuttle-color-on-primary); font-weight: 500; }
  ${strong("[data-selected]")} { background-color: var(--cuttle-color-primary); }
  button:disabled { color: ${ink("38%")}; }
`;
/** For the date picker. */
export const datePicker = picker;
/** For the time picker. */
export const timePicker = `
  ${picker}
  ${timeCss(mix("var(--cuttle-color-primary-text)", "8%"))}
  ${rippleCss}
`;
/** For the date and time picker. */
export const dateTimePicker = timePicker;
/** For the date range picker. */
export const dateRangePicker = `${datePicker}
  /* The label is there while it is empty. */
  [data-labeled]:not([data-filled], [data-focused], [data-has-start]) [part="separator"] { opacity: 0; }
`;
/** For a shortcut in it. */
export const dateShortcut = dateShortcutCss({ radius: "4px", padding: `${space(6)} ${space(12)}` });
/** For the color panel. */
export const colorPanel = colorPanelCss({ swatch: "50%", shade: "4px", sample: "4px" });
/** For the color picker. */
export const colorPicker = `${picker} ${colorPickerCss}`;
