/** The styles of the button that are the same in every theme: layout, and no visual values. */
import { strong } from "../css.js";
import { intentStylesFor } from "../intents.js";

/** Pressed now, or kept pressed with `active`. */
const HELD = ":is(:active, [data-active])";

/** Before the theme. */
export const base = `
  ${intentStylesFor("neutral")}
  /* A toolbar at a side of the page changes these. */
  :host { display: var(--_bar-display, inline-flex); vertical-align: middle; }
  :host([icon-only]) { width: var(--_bar-fit, auto); --_bar-justify: center; }
  :host([disabled]) { pointer-events: none; }
  :host(:state(disabled)) { pointer-events: none; }
  [part="base"] {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: var(--_bar-justify, center);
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

  /* In a button group, which says where the button is. */
  :host(:is([data-group="start"], [data-group="middle"])) ${strong('[part="base"]')} {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  :host(:is([data-group="end"], [data-group="middle"])) ${strong('[part="base"]')} {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  /* Two lines beside each other would look twice as thick. */
  :host(:is([data-group="end"], [data-group="middle"])) [data-variant="outline"] {
    margin-inline-start: calc(-1 * var(--cuttle-border-width));
  }
  :host([data-group]) [part="base"]:is(:hover, :focus-visible) { z-index: 1; }
  :host(:is([data-group="start"], [data-group="middle"])) ${strong(':is([data-variant="solid"], [data-variant="soft"])')} {
    border-inline-end-color: color-mix(in srgb, currentColor 30%, transparent);
  }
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
  [part="base"]${HELD}:where(:enabled) { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  [part="base"][data-variant="solid"]:not([data-intent="neutral"])${HELD}:where(:enabled) {
    background: ButtonFace;
    color: ButtonText;
  }
  [part="base"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="base"]:disabled, [part="base"][data-variant="solid"]:not([data-intent="neutral"]):disabled {
    border-color: GrayText;
    background: ButtonFace;
    color: GrayText;
  }
  [part="effects"] { display: none; }
`;
