/** A menu that comes from the bottom of the window, before the theme. */
import { SAFE } from "../safe-area.js";

/** When a menu comes from the bottom of the window. */
export type FromBottom = "never" | "phone" | "always";

export const fromBottomBase = `
  [part="popup"][data-from-bottom] {
    inset: auto 0 0;
    width: auto;
    min-width: 0;
    max-width: 640px;
    max-height: calc(100dvh - 48px);
    margin-inline: auto;
    padding: 0 0 ${SAFE.bottom};
    overscroll-behavior: contain;
    touch-action: pan-y pinch-zoom;
  }
  [part="popup"][data-from-bottom]::backdrop { background: var(--cuttle-color-scrim); }
  [part="grip"] { display: block; width: 40px; height: 4px; margin: 12px auto 8px; border-radius: 99px; background: var(--cuttle-border-control); }
  [part="cancel"] {
    all: unset;
    box-sizing: border-box;
    display: block;
    width: 100%;
    text-align: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="cancel"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  @keyframes menu-rise { from { translate: 0 100%; } }
  @keyframes menu-sink { to { translate: 0 100%; } }
`;
