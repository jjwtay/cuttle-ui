/** The form components of Material UI, from `OutlinedInput.js`, `InputLabel.js` and others. */
import { ink, mix, space, strong, tint } from "../../internal/css.js";
import { rippleCss } from "./ripple-css.js";
import { extraSmallField } from "../skinny.js";

const DISABLED = ink("38%");
const PRIMARY = "var(--cuttle-color-primary-text)";
const DANGER = "var(--cuttle-color-danger-text)";
/** When the label sits in the border instead of in the field. */
const FLOATING =
  "[part=base]:is([data-filled], [data-focused], [data-has-start], :has([part=input]:autofill))";

const helpText = `
  [part="help"] {
    margin: 3px ${space(14)} 0;
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.75rem;
    line-height: 1.66;
    letter-spacing: 0.03333em;
  }
  [data-invalid] ~ [part="help"], [data-invalid] [part="help"] { color: ${DANGER}; }
  [data-disabled] ~ [part="help"], [data-disabled] [part="help"] { color: ${DISABLED}; }
`;

/** For the text field, the textarea and the select. */
export const field = `
  [part="base"] {
    --_y: 16.5px;
    --_label: 16px;
    font-size: 1rem;
    line-height: 1.4375em;
    letter-spacing: 0.00938em;
  }
  [data-size="small"] { --_y: 8.5px; --_label: 9px; }
  [data-size="large"] { --_y: 20.5px; --_label: 20px; }
  [part="control"] { gap: ${space(8)}; padding: 0 ${space(14)}; border-radius: var(--cuttle-radius-control); }
  [part~="input"] {
    box-sizing: content-box;
    height: 1.4375em; padding: var(--_y) 0; }
  ::slotted([slot]) { color: var(--cuttle-color-on-surface-muted); }

  [part="label"] {
    position: absolute;
    top: 0;
    inset-inline-start: ${space(14)};
    z-index: 1;
    max-width: calc(100% - 24px);
    overflow: hidden;
    color: var(--cuttle-color-on-surface-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
    pointer-events: none;
    transform: translateY(var(--_label));
    transform-origin: top left;
    transition: color 200ms, transform 200ms, max-width 200ms;
    transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  [part="label"]:dir(rtl) { transform-origin: top right; }
  ${FLOATING} [part="label"] {
    max-width: calc(133% - 32px);
    transform: translateY(-9px) scale(0.75);
  }
  [data-labeled]:not([data-filled], [data-focused], [data-has-start]) [part~="input"]::placeholder { opacity: 0; }

  [part="outline"] {
    position: absolute;
    inset: -5px 0 0;
    display: block;
    min-width: 0;
    margin: 0;
    /* The gap for the label starts where the text does. */
    padding: 0 calc(${space(14)} - 6px);
    overflow: hidden;
    border: 1px solid var(--cuttle-border-control);
    border-radius: inherit;
    pointer-events: none;
  }
  legend {
    display: block;
    width: auto;
    max-width: 0.01px;
    height: 11px;
    padding: 0;
    overflow: hidden;
    font-size: 0.75em;
    white-space: nowrap;
    visibility: hidden;
    transition: max-width 50ms cubic-bezier(0, 0, 0.2, 1);
  }
  legend span { display: inline-block; padding: 0 5px; }
  ${FLOATING} legend { max-width: 100%; transition: max-width 100ms cubic-bezier(0, 0, 0.2, 1) 50ms; }
  [part="base"]:not([data-labeled]) legend span { display: none; }

  @media (hover: hover) {
    [part="control"]:hover [part="outline"] { border-color: var(--cuttle-color-on-surface); }
  }
  ${strong('[data-focused] [part="outline"]')} { border: 2px solid ${PRIMARY}; }
  [data-focused] [part="label"] { color: ${PRIMARY}; }
  ${strong('[data-invalid] [part="outline"]')} { border-color: ${DANGER}; }
  [data-invalid] [part="label"], [part="required"] { color: ${DANGER}; }
  [part="base"]:not([data-invalid]) [part="required"] { color: inherit; }
  ${strong('[data-disabled] [part="outline"]')} { border-color: ${ink("30%")}; }
  [data-disabled] :is([part="label"], [part~="input"]) { color: ${DISABLED}; }
  ${helpText}
  @media (prefers-reduced-motion: reduce) { [part="label"], legend { transition: none; } }
  ${extraSmallField}
`;

/** For the textarea. */
export const textarea = `
  ${field}
  [part="control"] { padding: var(--_y) ${space(14)}; }
  [part~="input"] { height: auto; padding: 0; }
`;

const choice = `
  [part="base"] {
    margin-inline-start: calc((var(--_box) - var(--_control)) / 2);
    font-size: 1rem;
    line-height: 1.5;
    letter-spacing: 0.00938em;
  }
  [part="control"] { width: var(--_control); height: var(--_control); }
  [part="box"] {
    width: var(--_box);
    height: var(--_box);
    border: 2px solid var(--cuttle-color-on-surface-muted);
    transition: background-color 150ms, border-color 150ms;
  }
  [part="effects"] { color: var(--cuttle-intent-text); }
  [data-invalid] [part="box"] { border-color: ${DANGER}; }
  [data-disabled] { color: ${DISABLED}; }
  ${strong('[data-disabled] [part="box"]')} { border-color: ${ink("30%")}; }
  @media (hover: hover) {
    [part="base"]:not([data-disabled]):hover [part="effects"] {
      background-color: ${tint("var(--cuttle-intent-text)", 4)};
    }
  }
  ${helpText}
  [part="help"] { margin: 3px 0 0; }
  ${rippleCss}
`;

/** For the checkbox. */
export const checkbox = `
  [part="base"] { --_control: 42px; --_box: 18px; }
  [data-size="small"] { --_control: 38px; --_box: 15px; }
  [data-size="large"] { --_control: 46px; --_box: 21px; }
  ${choice}
  [part="box"] { border-radius: 2px; }
  :is([data-checked], [data-indeterminate]) [part="box"] {
    border-color: var(--cuttle-intent);
    background-color: var(--cuttle-intent);
    color: var(--cuttle-on-intent);
  }
  [part="mark"] { flex: none; width: calc(100% + 4px); height: calc(100% + 4px); }
  ${strong('[data-disabled]:is([data-checked], [data-indeterminate]) [part="box"]')} { border-color: transparent; }
  [data-disabled]:is([data-checked], [data-indeterminate]) [part="box"] {
    background-color: ${ink("30%", "var(--cuttle-color-surface)")};
    color: var(--cuttle-color-surface);
  }
`;

/** For a radio button. */
export const radio = `
  [part="base"] { --_control: 42px; --_box: 20px; }
  [data-size="small"] { --_control: 38px; --_box: 16.7px; }
  [data-size="large"] { --_control: 46px; --_box: 23.3px; }
  ${choice}
  [data-checked] [part="box"] { border-color: var(--cuttle-intent-text); color: var(--cuttle-intent-text); }
  [part="mark"] { flex: none; width: 50%; height: 50%; padding: 1px; }
  [data-disabled] [part="mark"] { background-color: ${ink("30%")}; }
`;

/** For what is around the radio buttons. */
export const radioGroup = `
  [part="label"] {
    margin-bottom: ${space(4)};
    color: var(--cuttle-color-on-surface-muted);
    line-height: 1.4375em;
    letter-spacing: 0.00938em;
  }
  :host([orientation="horizontal"]) [part="items"] { gap: 0 ${space(16)}; }
  [data-invalid] [part="label"] { color: ${DANGER}; }
  [data-disabled] [part="label"] { color: ${DISABLED}; }
  ${helpText}
  [part="help"] { margin: 3px 0 0; }
`;

/** For the switch. */
export const switchCss = `
  [part="base"] {
    --_thumb: 20px;
    --_width: 34px;
    --_height: 14px;
    margin-inline-start: -9px;
    font-size: 1rem;
    line-height: 1.5;
    letter-spacing: 0.00938em;
  }
  [data-size="small"] { --_thumb: 16px; --_width: 26px; --_height: 10px; }
  [data-size="large"] { --_thumb: 24px; --_width: 42px; --_height: 18px; }
  [part="control"] { padding: 12px; }
  [part="track"] {
    width: var(--_width);
    height: var(--_height);
    background-color: var(--cuttle-border-control);
    transition: background-color 150ms var(--cuttle-easing);
  }
  [part="thumb"] {
    position: relative;
    flex: none;
    width: var(--_thumb);
    height: var(--_thumb);
    margin-inline-start: -3px;
    background-color: ${mix("white", "100%")};
    box-shadow: var(--cuttle-shadow-1);
    transition: margin 150ms var(--cuttle-easing), background-color 150ms var(--cuttle-easing);
  }
  [part="effects"] { inset: -9px; color: var(--cuttle-intent-text); }
  [data-checked] [part="track"] { background-color: ${mix("var(--cuttle-intent)", "50%", "var(--cuttle-color-surface)")}; }
  [data-checked] [part="thumb"] {
    margin-inline-start: calc(var(--_width) - var(--_thumb) + 3px);
    background-color: var(--cuttle-intent);
  }
  @media (hover: hover) {
    [part="base"]:not([data-disabled]):hover [part="effects"] {
      background-color: ${tint("var(--cuttle-intent-text)", 4)};
    }
  }
  [data-disabled] { color: ${DISABLED}; }
  [data-disabled] [part="track"] { background-color: ${ink("12%", "var(--cuttle-color-surface)")}; }
  [data-disabled] [part="thumb"] { background-color: ${ink("8%", "var(--cuttle-color-surface)")}; }
  ${helpText}
  [part="help"] { margin: 3px 0 0; }
  ${rippleCss}
  @media (prefers-reduced-motion: reduce) { [part="track"], [part="thumb"] { transition: none; } }
`;
