/** From the tokens of `slider`, `date-picker` and `time-picker`. */
import { dateShortcutCss } from "../date-shortcut.js";
import { ink, mix, space } from "../../internal/css.js";
import { calendar as olderCalendar, slider as olderSlider } from "../material-2/inputs.js";
import { colorPanelCss, colorPickerCss } from "../color.js";
import { timeCss } from "../time.js";
import { field } from "./forms.js";
import { MENU, surface } from "./popups.js";

const HOVER = ink("8%");

/** For the slider. */
export const slider = `
  ${olderSlider}
  [part="base"] { font-size: 0.875rem; line-height: 1.25rem; letter-spacing: 0; }
  [part="track"] { background-color: ${mix("var(--cuttle-intent-text)", "24%", "var(--cuttle-color-surface)")}; }
  [part="help"] { line-height: 1rem; letter-spacing: 0; }
`;
/** For the file field: the outlined field, with the text of a button in it. */
export const fileField = `
  ${field}
  [part="browse"] { color: var(--cuttle-color-primary-text); font-size: 0.875rem; font-weight: 500; }
  [data-disabled] [part="browse"] { color: inherit; }
`;
const picker = `
  ${field}
  ${surface}
  [part="toggle"] { margin-inline-end: ${space(-4)}; border-radius: 50%; }
`;
/** For the calendar. */
export const calendar = `
  ${olderCalendar}
  [part="base"] { --_cell: 40px; padding: ${space(8)} ${space(12)}; }
  [part="title"] { padding: ${space(8)} ${space(12)}; border-radius: 99px; color: var(--cuttle-color-on-surface-muted); font-size: 0.875rem; }
  [part="weekday"] { color: var(--cuttle-color-on-surface); }
  [part~="day"] { font-size: 0.875rem; letter-spacing: 0; }
  [data-today] { box-shadow: inset 0 0 0 1px var(--cuttle-color-primary-text); }
  [data-today]:not([data-selected]) { color: var(--cuttle-color-primary-text); }
  @media (hover: hover) { :is([part="title"], [part~="step"], [part~="day"], [part~="year"]):not(:disabled):hover { background-color: ${HOVER}; } }
`;
/** For the date picker. */
export const datePicker = `${picker} [part="popup"] { border-radius: 16px; }`;
/** For the time picker. */
export const timePicker = `
  ${picker}
  ${timeCss(HOVER)}
  [part="popup"] { border-radius: 16px; }
`;
/** For the date and time picker. */
export const dateTimePicker = `${timePicker} [part="actions"] { background: ${MENU}; }`;
/** For the date range picker. */
export const dateRangePicker = `${datePicker}
  /* The label is there while it is empty. */
  [data-labeled]:not([data-filled], [data-focused], [data-has-start]) [part="separator"] { opacity: 0; }
`;
/** For a shortcut in it. */
export const dateShortcut = dateShortcutCss({
  radius: "99px",
  padding: `${space(8)} ${space(16)}`,
});
/** For the color panel. */
export const colorPanel = colorPanelCss({ swatch: "50%", shade: "8px", sample: "50%" });
/** For the color picker. */
export const colorPicker = `${picker} ${colorPickerCss} [part="popup"] { border-radius: 16px; }`;
