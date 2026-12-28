/** The styles of the button that are the same in every theme: layout, and no visual values. */
import { intentStylesFor } from "../intents.js";

/** Before the theme. */
export const base = `
  ${intentStylesFor("neutral")}
  :host { display: inline-flex; vertical-align: middle; }
  :host([disabled]) { pointer-events: none; }
  :host(:state(disabled)) { pointer-events: none; }
  [part="base"] {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    text-align: center;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  [part="base"]:disabled { cursor: default; }
  [part="base"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  [part="effects"] {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    pointer-events: none;
  }
  ::slotted(svg) { flex: none; }
`;

/** Windows high contrast mode, after the theme. */
export const forcedColors = `
  [part="base"] {
    border: 1px solid ButtonBorder;
    background: ButtonFace;
    color: ButtonText;
    opacity: 1;
    transition: none;
  }
  [part="base"]:hover { border-color: Highlight; }
  [part="base"][data-variant="solid"]:not([data-intent="neutral"]) {
    forced-color-adjust: none;
    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
  }
  [part="base"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="base"]:disabled, [part="base"][data-variant="solid"]:not([data-intent="neutral"]):disabled {
    border-color: GrayText;
    background: ButtonFace;
    color: GrayText;
  }
  [part="effects"] { display: none; }
`;
