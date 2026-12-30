/** The form controls of iOS 26, from Apple's guidelines and from Framework7. */
import { ink, space } from "../../internal/css.js";

const DANGER = "var(--cuttle-color-danger-text)";
const DISABLED = ink("30%");
const texts = `
  [part="help"] { margin-top: ${space(6)}; color: var(--cuttle-color-on-surface-muted); font-size: 0.8125rem; line-height: 1.125rem; }
  [data-invalid] ~ [part="help"], [data-invalid] [part="help"] { color: ${DANGER}; }
  [part="required"] { color: ${DANGER}; }
`;

/** For the text field, the textarea and the select: like a group with one row. */
export const field = `
  [part="base"] { --_height: 44px; font-size: var(--cuttle-font-size-md); line-height: 1.375rem; }
  [data-size="small"] { --_height: 36px; }
  [data-size="large"] { --_height: 52px; }
  [part="label"] {
    align-self: flex-start;
    padding: 0 ${space(16)} ${space(6)};
    color: var(--cuttle-color-on-surface-muted);
    font-size: var(--cuttle-font-size-sm);
    line-height: 1.25rem;
  }
  [part="control"] {
    gap: ${space(8)};
    min-height: var(--_height);
    padding: 0 ${space(15)};
    border: 1px solid var(--cuttle-border-control);
    border-radius: calc(var(--_height) / 2);
    background-color: var(--cuttle-color-field-fill);
  }
  ::slotted([slot]) { color: var(--cuttle-color-on-surface-muted); }
  [data-focused] [part="control"] { border-color: var(--cuttle-focus); box-shadow: 0 0 0 1px var(--cuttle-focus); }
  [data-invalid] [part="control"] { border-color: ${DANGER}; }
  [data-invalid][data-focused] [part="control"] { box-shadow: 0 0 0 1px ${DANGER}; }
  [data-disabled] [part="control"] { border-color: ${ink("14%")}; background-color: transparent; color: ${DISABLED}; }
  ${texts}
  [part="help"] { margin-inline: ${space(16)}; }
`;
/** For the textarea. */
export const textarea = `${field} [part="control"] { padding: ${space(10)} ${space(15)}; }`;

/** For the switch. It is green, whatever the main color, unless the page gives it an \`intent\`. */
export const switchCss = `
  :host(:not([intent])) { --cuttle-intent: var(--cuttle-color-success); }
  [part="base"] { --_width: 64px; --_height: 28px; --_thumb: 38px; gap: ${space(12)}; font-size: var(--cuttle-font-size-md); line-height: 1.375rem; }
  /* No room for a label that is not there. */
  :host([aria-label]) [part="base"] { gap: 0; }
  [data-size="small"] { --_width: 52px; --_height: 23px; --_thumb: 31px; }
  [data-size="large"] { --_width: 78px; --_height: 34px; --_thumb: 46px; }
  /* A darker edge than on an iPhone, which shows where it is with a contrast of 3:1. */
  [part="track"] {
    --_edge: var(--cuttle-border-control);
    width: var(--_width);
    height: var(--_height);
    padding: 0 2px;
    background-color: ${ink("14%", "var(--cuttle-color-surface-raised)")};
    box-shadow: inset 0 0 0 1px var(--_edge);
    transition: background-color var(--cuttle-duration-fast) var(--cuttle-easing);
  }
  [part="thumb"] {
    width: var(--_thumb);
    height: calc(var(--_height) - 4px);
    border-radius: 99px;
    background-color: white;
    box-shadow: 0 0 0 1px var(--_edge);
    transition: margin var(--cuttle-duration-normal) var(--cuttle-easing);
  }
  [part="effects"] { display: none; }
  [data-checked] [part="track"] { --_edge: ${ink("22%", "var(--cuttle-intent)")}; background-color: var(--cuttle-intent); }
  [data-checked] [part="thumb"] { margin-inline-start: calc(var(--_width) - var(--_thumb) - 4px); }
  [part="base"]:not([data-disabled]):active [part="thumb"] { scale: 1.12 1.2; }
  [data-disabled] { color: ${DISABLED}; }
  [data-disabled] [part="control"] { opacity: 0.45; }
  ${texts}
  @media (prefers-reduced-motion: reduce) {
    [part="track"], [part="thumb"] { transition: none; }
    [part="base"]:not([data-disabled]):active [part="thumb"] { scale: none; }
  }
`;
