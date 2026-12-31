/** From `slider.tsx`, `input.tsx` and `calendar.tsx`. */
import { dateShortcutCss } from "../date-shortcut.js";
import { mix, space, tint, strong } from "../../internal/css.js";
import { colorPanelCss, colorPickerCss } from "../color.js";
import { timeCss } from "../time.js";
import { field } from "./forms.js";
import { surface } from "./popups.js";

const ACCENT = tint("var(--cuttle-color-on-surface)", 4);
const chosen = (selector: string): string => `
  ${strong(selector)} { background-color: var(--cuttle-color-primary); }
  ${selector} { color: var(--cuttle-color-on-primary); }
`;

/** For the slider. */
export const slider = `
  [part="base"] { --_thumb: 16px; --_track: 6px; line-height: 1.375; }
  [data-size="small"] { --_thumb: 12px; --_track: 4px; }
  [data-size="large"] { --_thumb: 20px; --_track: 8px; }
  [part="header"] { margin-bottom: ${space(6)}; }
  [part="label"] { font-weight: var(--cuttle-font-weight-strong); }
  [part="value"] { color: var(--cuttle-color-on-surface-muted); }
  [part="track"] { background-color: ${mix("var(--cuttle-color-on-surface)", "10%", "var(--cuttle-color-surface)")}; }
  [part~="thumb"] { border: 1px solid var(--cuttle-intent-text); background-color: ${mix("white", "100%")}; box-shadow: var(--cuttle-shadow-2); }
  [part="effects"] { display: none; }
  @media (hover: hover) {
    [part="base"]:not([data-disabled]) [part~="thumb"]:not(:has(input:focus-visible)):hover { outline: 4px solid ${mix("var(--cuttle-focus)", "50%")}; }
  }
  [part="help"] { margin-top: ${space(6)}; font-size: var(--cuttle-font-size-md); }
  [data-disabled] { opacity: 0.5; }
`;
/** For the file field. */
export const fileField = `${field} [part="browse"] { font-weight: var(--cuttle-font-weight-strong); }`;
const picker = `
  ${field}
  ${surface}
  [part="toggle"] { margin-inline-end: ${space(-4)}; }
  [part="toggle-icon"] { width: 16px; height: 16px; }
`;
/** For the calendar. */
export const calendar = `
  [part="base"] { --_cell: 32px; padding: ${space(8)}; ${"font-size: var(--cuttle-font-size-md);"} }
  [part="header"] { margin-bottom: ${space(4)}; }
  [part="title"] { padding: ${space(4)} ${space(8)}; border-radius: 8px; font-weight: var(--cuttle-font-weight-strong); }
  .icon { width: 16px; height: 16px; }
  [part~="step"], [part~="day"], [part~="year"] { border-radius: 8px; }
  [part="weekday"] { font-size: 0.8rem; }
  td { padding-top: ${space(8)}; }
  @media (hover: hover) { :is([part="title"], [part~="step"], [part~="day"], [part~="year"]):not(:disabled):hover { background-color: ${ACCENT}; } }
  [data-today] { background-color: var(--cuttle-color-neutral); color: var(--cuttle-color-on-neutral); }
  ${chosen("[data-selected]")}
  button:disabled { opacity: 0.5; }
`;
/** For the date picker. */
export const datePicker = picker;
/** For the time picker. */
export const timePicker = `
  ${picker}
  ${timeCss(ACCENT)}
`;
/** For the date and time picker. */
export const dateTimePicker = timePicker;
/** For the date range picker. */
export const dateRangePicker = datePicker;
/** For a shortcut in it. */
export const dateShortcut = dateShortcutCss({ radius: "8px", padding: `${space(6)} ${space(10)}` });
/** For the color panel. */
export const colorPanel = colorPanelCss({ swatch: "50%", shade: "8px", sample: "8px" });
/** For the color picker. */
export const colorPicker = `${picker} ${colorPickerCss}`;
