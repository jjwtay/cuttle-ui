/** The form controls of Fluent, from `useInputStyles`, `useCheckboxStyles` and others. */
import { ink, space, strong } from "../../internal/css.js";
import { extraSmallField } from "../skinny.js";

const DANGER = "var(--cuttle-color-danger-text)";
const DISABLED = ink("30%");
const texts = `
  [part="help"] { margin-top: 2px; color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; line-height: 1rem; }
  [data-invalid] ~ [part="help"], [data-invalid] [part="help"] { color: ${DANGER}; }
  [part="required"] { color: ${DANGER}; }
`;

/** For the text field, the textarea and the select. A line grows along the bottom on focus. */
export const field = `
  [part="base"] { --_height: 32px; font-size: var(--cuttle-font-size-md); line-height: 1.25rem; }
  [data-size="small"] { --_height: 24px; }
  [data-size="large"] { --_height: 40px; }
  [part="label"] { align-self: flex-start; padding: 2px 0 ${space(4)}; }
  [part="control"] {
    gap: ${space(6)};
    min-height: var(--_height);
    padding: 0 ${space(11)};
    border: 1px solid var(--cuttle-color-border);
    border-bottom-color: var(--cuttle-border-control);
    border-radius: var(--cuttle-radius-control);
    background-color: var(--cuttle-color-surface);
  }
  [data-size="small"] [part="control"] { font-size: var(--cuttle-font-size-sm); }
  [data-size="large"] [part="control"] { font-size: var(--cuttle-font-size-lg); }
  [part="control"]::after {
    position: absolute;
    inset: auto -1px -1px;
    height: 2px;
    border-radius: 0 0 var(--cuttle-radius-control) var(--cuttle-radius-control);
    background-color: var(--cuttle-color-primary-text);
    content: "";
    transform: scaleX(0);
    transition: transform 100ms cubic-bezier(0.7, 0, 1, 0.5);
  }
  [data-focused] [part="control"]::after { transform: scaleX(1); transition: transform 200ms cubic-bezier(0, 0, 0, 1); }
  ::slotted([slot]) { color: var(--cuttle-color-on-surface-muted); }
  @media (hover: hover) { [part="control"]:hover { border-color: ${ink("26%")} ${ink("26%")} var(--cuttle-border-control); } }
  [data-invalid] [part="control"] { border-color: ${DANGER}; }
  [data-disabled] [part="control"] { border-color: ${ink("14%")}; background-color: transparent; color: ${DISABLED}; }
  ${texts}
  @media (prefers-reduced-motion: reduce) { [part="control"]::after { transition: none !important; } }
  ${extraSmallField}
`;
/** For the textarea. */
export const textarea = `${field} [part="control"] { padding: ${space(5)} ${space(11)}; }`;

const choice = `
  [part="base"] { --_box: 16px; font-size: var(--cuttle-font-size-md); line-height: 1.25rem; }
  [data-size="small"] { --_box: 14px; }
  [data-size="large"] { --_box: 20px; }
  [part="control"] { margin: ${space(8)} ${space(8)} ${space(8)} 0; }
  [part="label"] { padding: ${space(6)} ${space(8)} ${space(6)} ${space(4)}; }
  [part="box"] { width: var(--_box); height: var(--_box); }
  [data-invalid] [part="box"] { border-color: ${DANGER}; }
  [data-disabled] { color: ${DISABLED}; }
  ${strong('[data-disabled] [part="box"]')} { border-color: ${ink("20%")}; }
  ${texts}
  [part="help"] { margin-top: 0; }
`;
/** For the checkbox. */
export const checkbox = `
  ${choice}
  [part="box"] { border-radius: 2px; }
  [data-checked]:not([data-indeterminate]) [part="box"] {
    border-color: var(--cuttle-intent-text);
    background-color: var(--cuttle-intent-text);
    color: var(--cuttle-color-surface);
  }
  [data-indeterminate] [part="box"] { border-color: var(--cuttle-intent-text); color: var(--cuttle-intent-text); }
  ${strong('[data-disabled][data-checked] [part="box"]')} { background-color: transparent; color: ${DISABLED}; }
`;
/** For a radio button. */
export const radio = `
  ${choice}
  [data-checked] [part="box"] { border-color: var(--cuttle-intent-text); color: var(--cuttle-intent-text); }
  [part="mark"] { width: 62.5%; height: 62.5%; }
  [data-disabled] [part="mark"] { background-color: ${DISABLED}; }
`;
/** For what is around the radio buttons. */
export const radioGroup = `
  [part="base"] { font-size: var(--cuttle-font-size-md); line-height: 1.25rem; }
  ${texts}
`;
/** For the switch. */
export const switchCss = `
  ${choice}
  [part="base"] { --_width: 40px; --_height: 20px; }
  [data-size="small"] { --_width: 32px; --_height: 16px; }
  [data-size="large"] { --_width: 50px; --_height: 25px; }
  [part="track"] {
    width: var(--_width);
    height: var(--_height);
    padding: 0 2px;
    border: 1px solid var(--cuttle-border-control);
    background-color: transparent;
    transition: background-color 200ms cubic-bezier(0.33, 0, 0.67, 1);
  }
  [part="thumb"] {
    width: calc(var(--_height) - 6px);
    height: calc(var(--_height) - 6px);
    background-color: var(--cuttle-border-control);
    transition: margin 200ms cubic-bezier(0.33, 0, 0.67, 1);
  }
  [part="effects"] { display: none; }
  [data-checked] [part="track"] { border-color: var(--cuttle-intent-text); background-color: var(--cuttle-intent-text); }
  [data-checked] [part="thumb"] {
    margin-inline-start: calc(var(--_width) - var(--_height));
    background-color: var(--cuttle-color-surface);
  }
  [data-disabled] [part="track"] { border-color: ${ink("20%")}; }
  [data-disabled][data-checked] [part="track"] { background-color: ${ink("8%")}; }
  [data-disabled] [part="thumb"] { background-color: ${DISABLED}; }
  @media (prefers-reduced-motion: reduce) { [part="track"], [part="thumb"] { transition: none; } }
`;
