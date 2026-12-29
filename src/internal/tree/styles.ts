/** The styles of a row in a tree that are the same in every theme. */

/**
 * Each level lies `--_indent` further from the edge. A theme sets that, and `--_start`, the room
 * before the arrow. The two names for the level are needed because a variable cannot count itself.
 */
export const treeItemBase = `
  :host { --_here: var(--_level, 0); --_indent: 24px; --_start: 4px; display: block; outline: none; }
  :host([hidden]) { display: none; }
  [part="base"] { color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
  [part="row"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    padding-inline-start: calc(var(--_start) + var(--_here) * var(--_indent));
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [data-disabled] > [part="row"] { cursor: default; }
  :host(:focus-visible) [part="row"] {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [part="arrow"] {
    box-sizing: border-box;
    width: 24px;
    height: 24px;
    padding: 3px;
    border-radius: var(--cuttle-radius-control);
    cursor: pointer;
    transition: rotate var(--cuttle-duration-fast) var(--cuttle-easing);
  }
  [part="arrow"]:dir(rtl) { rotate: 180deg; }
  [data-open] > [part="row"] [part="arrow"] { rotate: 90deg; }
  [part="base"]:not([data-parent]) > [part="row"] [part="arrow"] { visibility: hidden; }
  [part="text"] { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
  [part="effects"] { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  [data-disabled] > [part="row"] > [part="effects"] { display: none; }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; }
  ::slotted(svg[slot="start"]) { width: 1.25em; height: 1.25em; }
  [part="items"] { --_level: calc(var(--_here) + 1); position: relative; }
  [part="items"][hidden] { display: none; }
  [part="guide"] {
    position: absolute;
    z-index: 1;
    inset-block: 0;
    inset-inline-start: calc(var(--_start) + var(--_here) * var(--_indent) + 12px);
    display: none;
    border-inline-start: 1px solid var(--cuttle-color-border);
    pointer-events: none;
  }
  [data-guides] > [part="items"] > [part="guide"] { display: block; }
  @media (prefers-reduced-motion: reduce) { [part="arrow"] { transition: none; } }
`;

/** Windows high contrast mode, after the theme. */
export const treeItemForcedColors = `
  [data-selected] > [part="row"] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  :host(:focus-visible) [data-selected] > [part="row"] { outline-color: HighlightText; }
  [data-disabled] > [part="row"] :is([part="text"], ::slotted(*)) { color: GrayText; opacity: 1; }
  [part="effects"] { display: none; }
`;
