/** The form controls of Bootstrap: `form-control`, `form-select`, `form-check` and `form-switch`. */
import { ink, mix, space } from "../../internal/css.js";
import { extraSmallField } from "../skinny.js";

const DANGER = "var(--cuttle-color-danger-text)";
const RING = `border-color: var(--cuttle-focus);
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: 0;`;
const helpText = `
  [part="help"] { margin-top: ${space(4)}; color: var(--cuttle-color-on-surface-muted); font-size: 0.875em; line-height: 1.5; }
  [data-invalid] ~ [part="help"], [data-invalid] [part="help"] { color: ${DANGER}; }
`;

/** For the text field, the textarea and the select. */
export const field = `
  [part="base"] { --_x: ${space(12)}; --_y: ${space(6)}; font-size: var(--cuttle-font-size-md); line-height: 1.5; }
  [data-size="small"] { --_x: ${space(8)}; --_y: ${space(4)}; }
  [data-size="large"] { --_x: ${space(16)}; --_y: ${space(8)}; }
  [part="label"] { align-self: flex-start; margin-bottom: ${space(8)}; }
  [part="control"] {
    gap: ${space(8)};
    padding: 0 var(--_x);
    border: var(--cuttle-border-width) solid var(--cuttle-border-control);
    border-radius: var(--cuttle-radius-control);
    background-color: var(--cuttle-color-surface);
    transition: border-color 150ms ease-in-out;
  }
  [data-size="small"] [part="control"] { border-radius: 4px; font-size: var(--cuttle-font-size-sm); }
  [data-size="large"] [part="control"] { border-radius: 8px; font-size: var(--cuttle-font-size-lg); }
  [part~="input"] { padding: var(--_y) 0; }
  ::slotted([slot]) { color: var(--cuttle-color-on-surface-muted); }
  [data-focused] [part="control"] { ${RING} outline-color: ${mix("var(--cuttle-focus)", "100%")}; }
  [data-invalid] [part="control"] { border-color: ${DANGER}; }
  [data-invalid] [part="status-icon"] { display: block; color: ${DANGER}; }
  [data-disabled] [part="control"] { background-color: ${ink("8%")}; }
  ${helpText}
  ${extraSmallField}
`;
/** For the textarea. */
export const textarea = field;

const choice = `
  [part="base"] { gap: 0.5em; font-size: var(--cuttle-font-size-md); line-height: 1.5; }
  [data-size="small"] { font-size: var(--cuttle-font-size-sm); }
  [data-size="large"] { font-size: var(--cuttle-font-size-lg); }
  [part="box"] { width: 1em; height: 1em; background-color: var(--cuttle-color-surface); }
  [data-invalid] { color: ${DANGER}; }
  [data-invalid] [part="box"] { border-color: ${DANGER}; }
  [data-disabled] { opacity: 0.5; }
  ${helpText}
`;
/** For the checkbox. */
export const checkbox = `
  ${choice}
  [part="box"] { border-radius: 0.25em; }
  :is([data-checked], [data-indeterminate]) [part="box"] {
    border-color: var(--cuttle-intent);
    background-color: var(--cuttle-intent);
    color: var(--cuttle-on-intent);
  }
  input:focus-visible ~ [part="box"] { ${RING} }
`;
/** For a radio button. */
export const radio = `
  ${choice}
  [data-checked] [part="box"] {
    border-color: var(--cuttle-intent);
    background-color: var(--cuttle-intent);
    color: var(--cuttle-on-intent);
  }
  [part="mark"] { width: 0.5em; height: 0.5em; }
  :host(:focus-visible) [part="box"] { ${RING} }
`;
/** For what is around the radio buttons. */
export const radioGroup = `
  [part="label"] { margin-bottom: ${space(8)}; }
  [part="items"] { gap: 2px; }
  :host([orientation="horizontal"]) [part="items"] { gap: 2px ${space(16)}; }
  ${helpText}
`;
/** For the switch. */
export const switchCss = `
  ${choice}
  [part="track"] {
    width: 2em;
    height: 1em;
    padding: 0 0.125em;
    border: 1px solid var(--cuttle-border-control);
    background-color: var(--cuttle-color-surface);
    transition: background-color 150ms ease-in-out;
  }
  [part="thumb"] {
    width: 0.65em;
    height: 0.65em;
    background-color: var(--cuttle-border-control);
    transition: margin 150ms ease-in-out;
  }
  [part="effects"] { display: none; }
  [data-checked] [part="track"] { border-color: var(--cuttle-intent); background-color: var(--cuttle-intent); }
  [data-checked] [part="thumb"] { margin-inline-start: calc(100% - 0.65em); background-color: var(--cuttle-on-intent); }
  input:focus-visible ~ [part="track"] { ${RING} }
  @media (prefers-reduced-motion: reduce) { [part="track"], [part="thumb"] { transition: none; } }
`;
