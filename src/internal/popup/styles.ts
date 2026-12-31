/** The styles that all popups share. */
import { offBar } from "../bar-variables.js";
import { SAFE } from "../safe-area.js";

/** Before the theme: takes away what the browser gives to a popover. */
export const popupBase = `
  [part="popup"] {
    ${offBar}
    box-sizing: border-box;
    position: fixed;
    inset: auto;
    margin: 0;
    /* Does nothing by itself. It gives \`popup.ts\` these distances in pixels. */
    scroll-margin: ${SAFE.top} ${SAFE.inline} ${SAFE.bottom};
    padding: 0;
    overflow: auto;
    border: 0;
    outline: none;
    background: var(--cuttle-color-surface-raised);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    text-align: start;
    visibility: visible;
  }
`;

/** Windows high contrast mode, after the theme. */
export const popupForcedColors = `
  [part="popup"] { border: 1px solid CanvasText; background: Canvas; color: CanvasText; }
`;

/** For an item of a list in a popup. */
export const itemBase = `
  :host { display: block; outline: none; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  [data-disabled] { cursor: default; }
  [part="label"] { flex: 1 1 auto; min-width: 0; }
  [part="arrow"]:dir(rtl) { transform: scaleX(-1); }
  :host(:focus-visible) [part="base"], [part="base"][data-current] {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [part="effects"] { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
  ::slotted(svg) { flex: none; width: 1.25em; height: 1.25em; }
`;

/** Windows high contrast mode, for an item. */
export const itemForcedColors = `
  :host(:focus) [part="base"], [part="base"][data-current], [part="base"]:not([data-disabled]):hover {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
    outline: none;
  }
  [data-disabled] { color: GrayText; opacity: 1; }
  [part="effects"] { display: none; }
`;
