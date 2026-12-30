/** The styles of all fields that are the same in every theme. */
import { strong } from "../css.js";

/** Before the theme: layout, and hiding what only some themes use. */
export const fieldBase = `
  :host { display: block; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  [part="label"][hidden], [part="help"][hidden], [part="outline"], [part="status-icon"] { display: none; }
  /* A theme can let clicks go through the label, but not through a link in it. */
  [part="label"] ::slotted(*) { pointer-events: auto; }
  [part="required"] { margin-inline-start: 0.25em; }
  [part="control"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    min-width: 0;
  }
  [part~="input"] {
    all: unset;
    box-sizing: border-box;
    flex: 1 1 auto;
    width: 0;
    min-width: 0;
    text-align: start;
    cursor: text;
  }
  /* Safari on an iPhone zooms in on a field with smaller text, and does not zoom out again. */
  @media (pointer: coarse) { ${strong('[part~="input"]')} { font-size: max(16px, 1em); } }
  [part~="input"]::placeholder { color: var(--cuttle-color-on-surface-muted); opacity: 1; }
  [part~="input"]:disabled { cursor: default; }
  [part~="input"]:autofill { -webkit-text-fill-color: currentColor; }
  [part="help"] { overflow-wrap: anywhere; }
  ::slotted(svg) { flex: none; width: 1.25em; height: 1.25em; }
`;

/** Windows high contrast mode, after the theme. */
export const fieldForcedColors = `
  [part="control"] { border: 1px solid ButtonBorder; border-radius: 4px; }
  [part="outline"] { display: none; }
  [part="base"][data-focused] [part="control"] { outline: 2px solid Highlight; }
  [part="base"][data-invalid] [part="control"] { border-width: 2px; }
  [part="base"][data-disabled] { color: GrayText; opacity: 1; }
  [part="base"][data-disabled] [part="control"] { border-color: GrayText; }
`;
