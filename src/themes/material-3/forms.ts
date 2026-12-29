/**
 * The form controls of Material 3, from its tokens. Most of their shapes are still those of
 * Material 2, so this builds on them.
 */
import { ink, mix, space, strong } from "../../internal/css.js";
import {
  checkbox as olderCheckbox,
  field as olderField,
  radio as olderRadio,
  radioGroup as olderRadioGroup,
  textarea as olderTextarea,
} from "../material-2/forms.js";
import { rippleCss } from "./ripple-css.js";

const helpText = `
  [part="help"] { font-size: 0.75rem; line-height: 1rem; letter-spacing: 0; }
`;
const text = `
  [part="base"] { font-size: 1rem; line-height: 1.5rem; letter-spacing: 0; }
  [part~="input"] { height: 1.5rem; }
  [part="help"] { margin: ${space(4)} ${space(16)} 0; }
  [part="control"] { padding-inline: ${space(16)}; }
  [part="label"] { inset-inline-start: ${space(16)}; }
  [part="outline"] { padding: 0 calc(${space(16)} - 6px); }
  [part="base"] { --_y: 16px; }
  [data-size="small"] { --_y: 8px; }
  [data-size="large"] { --_y: 20px; }
  ${strong('[data-focused] [part="outline"]')} { border-width: 3px; }
  ${strong('[data-disabled] [part="outline"]')} { border-color: ${ink("12%")}; }
  ${helpText}
`;
/** For the text field and the select. */
export const field = `${olderField} ${text}`;
/** For the textarea. */
export const textarea = `${olderTextarea} ${text} [part~="input"] { height: auto; }`;

const choice = `
  [part="base"] { --_control: 40px; gap: ${space(4)}; font-size: 0.875rem; line-height: 1.25rem; letter-spacing: 0; }
  ${helpText}
  ${rippleCss}
`;
/** For the checkbox. */
export const checkbox = `${olderCheckbox} ${choice}`;
/** For a radio button. */
export const radio = `${olderRadio} ${choice}`;
/** For what is around the radio buttons. */
export const radioGroup = `${olderRadioGroup} [part="label"] { font-size: 0.875rem; } ${helpText}`;

/** For the switch. */
export const switchCss = `
  [part="base"] { --_width: 52px; --_height: 32px; --_off: 16px; --_on: 24px; gap: 12px; font-size: 0.875rem; line-height: 1.25rem; }
  [data-size="small"] { --_width: 40px; --_height: 24px; --_off: 12px; --_on: 18px; }
  [data-size="large"] { --_width: 62px; --_height: 38px; --_off: 20px; --_on: 29px; }
  [part="track"] {
    width: var(--_width);
    height: var(--_height);
    border: 2px solid var(--cuttle-border-control);
    background-color: ${ink("10%", "var(--cuttle-color-surface)")};
    transition: background-color 67ms linear;
  }
  [part="thumb"] {
    position: relative;
    flex: none;
    width: var(--_off);
    height: var(--_off);
    margin-inline-start: calc((var(--_height) - var(--_off)) / 2 - 2px);
    background-color: var(--cuttle-border-control);
    transition: margin 300ms var(--cuttle-easing), width 300ms var(--cuttle-easing), height 300ms var(--cuttle-easing);
  }
  [part="effects"] { inset: calc((var(--_off) - 40px) / 2); color: var(--cuttle-intent-text); }
  [data-checked] [part="effects"] { inset: calc((var(--_on) - 40px) / 2); }
  [data-checked] [part="track"] { border-color: var(--cuttle-intent); background-color: var(--cuttle-intent); }
  [data-checked] [part="thumb"] {
    width: var(--_on);
    height: var(--_on);
    margin-inline-start: calc(var(--_width) - var(--_on) - (var(--_height) - var(--_on)) / 2 - 2px);
    background-color: var(--cuttle-on-intent);
  }
  [data-disabled] { color: ${ink("38%")}; }
  [data-disabled] [part="track"] { border-color: ${ink("12%")}; background-color: ${ink("12%")}; }
  [data-disabled] [part="thumb"] { background-color: ${ink("38%", "var(--cuttle-color-surface)")}; }
  [part="help"] { margin-top: 4px; color: var(--cuttle-color-on-surface-muted); }
  ${helpText}
  ${rippleCss}
  @media (hover: hover) {
    [part="base"]:not([data-disabled]):hover [part="effects"] { background-color: ${mix("currentColor", "8%")}; }
  }
  @media (prefers-reduced-motion: reduce) { [part="track"], [part="thumb"] { transition: none; } }
`;
