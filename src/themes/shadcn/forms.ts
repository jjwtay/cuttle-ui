/** The form components of shadcn/ui, from `input.tsx`, `checkbox.tsx` and others. */
import { mix, space } from "../../internal/css.js";
import { extraSmallField } from "../skinny.js";

const DANGER = "var(--cuttle-color-danger-text)";
const RING = `border-color: var(--cuttle-focus);
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);`;

const texts = `
  [part="label"] {
    font-size: var(--cuttle-font-size-md);
    font-weight: var(--cuttle-font-weight-strong);
    line-height: 1.375;
  }
  [part="help"] {
    color: var(--cuttle-color-on-surface-muted);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.5;
  }
  [data-invalid] ~ [part="help"], [data-invalid] :is([part="help"], [part="label"]) { color: ${DANGER}; }
`;

/** For the text field, the textarea and the select. */
export const field = `
  ${texts}
  [part="base"] { --_height: 36px; gap: ${space(12)}; font-size: 1rem; line-height: 1.5; }
  @media (min-width: 768px) { [part="base"] { font-size: var(--cuttle-font-size-md); } }
  [data-size="small"] { --_height: 32px; }
  [data-size="large"] { --_height: 40px; }
  [part="label"] { align-self: flex-start; }
  [part="control"] {
    gap: ${space(8)};
    min-height: var(--_height);
    padding: 0 ${space(11)};
    border: var(--cuttle-border-width) solid var(--cuttle-border-control);
    border-radius: var(--cuttle-radius-control);
    background-color: var(--cuttle-color-field-fill);
    box-shadow: var(--cuttle-shadow-1);
    transition: border-color 150ms var(--cuttle-easing);
  }
  ::slotted([slot]) { width: 16px; height: 16px; color: var(--cuttle-color-on-surface-muted); }
  [data-focused] [part="control"] { ${RING} }
  [data-invalid] [part="control"] { border-color: ${DANGER}; }
  [data-disabled] { opacity: 0.5; }
  ${extraSmallField}
`;

/** For the textarea. */
export const textarea = `
  ${field}
  [part="control"] { min-height: 64px; padding: ${space(7)} ${space(11)}; }
`;

const choice = `
  /* As gray as neutral here, so it needs the same help. */
  :host([intent="secondary"]) {
    --cuttle-intent: var(--cuttle-intent-text);
    --cuttle-on-intent: var(--cuttle-color-surface);
  }
  ${texts}
  :host { gap: ${space(6)}; }
  [part="base"] { --_box: 16px; gap: ${space(12)}; font-size: var(--cuttle-font-size-md); }
  [data-size="small"] { --_box: 14px; }
  [data-size="large"] { --_box: 20px; }
  [part="label"]:has(slot) { line-height: 1.375; }
  [part="box"] {
    width: var(--_box);
    height: var(--_box);
    background-color: var(--cuttle-color-field-fill);
    box-shadow: var(--cuttle-shadow-1);
  }
  [data-invalid] [part="box"] { border-color: ${DANGER}; }
  [data-disabled] { opacity: 0.5; }
`;

/** For the checkbox. */
export const checkbox = `
  ${choice}
  [part="box"] { border-radius: 4px; }
  :is([data-checked], [data-indeterminate]) [part="box"] {
    border-color: var(--cuttle-intent);
    background-color: var(--cuttle-intent);
    color: var(--cuttle-on-intent);
  }
  [part="mark"] { stroke-width: 2.5; }
  input:focus-visible ~ [part="box"] { ${RING} }
`;

/** For a radio button. */
export const radio = `
  ${choice}
  [data-checked] [part="box"] { color: var(--cuttle-intent-text); }
  [part="mark"] { width: 8px; height: 8px; }
  :host(:focus-visible) [part="box"] { ${RING} }
`;

/** For what is around the radio buttons. */
export const radioGroup = `
  ${texts}
  [part="base"] { display: grid; gap: ${space(12)}; }
  [part="items"] { gap: ${space(12)}; }
  :host([orientation="horizontal"]) [part="items"] { gap: ${space(12)} ${space(24)}; }
  [data-disabled] { opacity: 0.5; }
`;

/** For the switch. */
export const switchCss = `
  ${choice}
  [part="base"] { --_height: 18.4px; --_width: 32px; --_thumb: 16px; }
  [data-size="small"] { --_height: 14px; --_width: 24px; --_thumb: 12px; }
  [data-size="large"] { --_height: 24px; --_width: 42px; --_thumb: 21px; }
  [part="track"] {
    width: var(--_width);
    height: var(--_height);
    border: 1px solid transparent;
    background-clip: border-box;
    box-shadow: var(--cuttle-shadow-1);
    transition: background-color 150ms var(--cuttle-easing);
  }
  [part="thumb"] {
    width: var(--_thumb);
    height: var(--_thumb);
    transition: margin 150ms var(--cuttle-easing);
  }
  [part="effects"] { display: none; }
  [data-checked] [part="track"] { background-color: var(--cuttle-intent); }
  [data-checked] [part="thumb"] {
    margin-inline-start: calc(var(--_width) - var(--_thumb) - 2px);
    background-color: ${mix("var(--cuttle-on-intent)", "100%")};
  }
  input:focus-visible ~ [part="track"] { ${RING} }
  @media (prefers-reduced-motion: reduce) { [part="track"], [part="thumb"] { transition: none; } }
`;
