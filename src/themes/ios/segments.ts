/** The segmented control of iOS 26, for the tabs and the toggle buttons: a white capsule in a gray one. */
import { ink, space } from "../../internal/css.js";

/** What they lie in. */
export const TROUGH: string = ink("calc(9% * var(--cuttle-color-tint-scale))");

/** What shows the chosen one: white, or a lighter gray in the dark. */
export const pill = `
  border-radius: 99px;
  background-color: ${ink("calc(26% * (var(--cuttle-color-tint-scale) - 1))", "var(--cuttle-color-surface-raised)")};
  box-shadow: var(--cuttle-shadow-1);
`;

/** The text in one of them. */
export const segment = `
  [part="base"] {
    gap: ${space(6)};
    min-height: 36px;
    padding: ${space(6)} ${space(16)};
    color: var(--cuttle-color-on-surface);
    font-size: var(--cuttle-font-size-sm);
    font-weight: 500;
    line-height: 1.25rem;
  }
  [part="base"][data-selected] { font-weight: var(--cuttle-font-weight-strong); }
  ::slotted(svg) { width: 20px; height: 20px; }
  [part="base"][data-disabled] { color: ${ink("30%")}; }
`;
