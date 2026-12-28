/** The button with a cross that closes a dialog, an alert or a toast. */
import { html } from "./lit.js";

/** Its markup. The theme styles the part `close`. */
export const closeButton = (label: string, close: () => void): unknown =>
  html`<button part="close" type="button" aria-label=${label} @click=${close}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
  </button>`;

/** Before the theme. */
export const closeButtonBase = `
  [part="close"] {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    min-height: 24px;
    cursor: pointer;
  }
  [part="close"] svg { width: 1.25em; height: 1.25em; fill: none; stroke: currentColor; stroke-width: 2; }
  [part="close"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
`;
