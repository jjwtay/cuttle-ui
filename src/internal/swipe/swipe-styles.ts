/** The styles of a row to swipe, before the theme. */

export const swipeBase = `
  :host { display: block; }
  [part="base"] {
    --_x: 0px;
    --_toward: 1;
    position: relative;
    overflow: clip;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    /* Sideways is for the row. Scrolling and making the page larger stay with the browser. */
    touch-action: pan-y pinch-zoom;
  }
  [part="base"]:dir(rtl) { --_toward: -1; }
  [part="row"] { position: relative; display: flex; align-items: center; translate: var(--_x) 0; }
  [part="content"] { flex: 1 1 auto; min-width: 0; }
  [part="menu"] { flex: none; }
  [part="more"] svg { fill: none; stroke: currentColor; stroke-width: 3.5; stroke-linecap: round; }
  /* As wide as the row leaves free, so that the row needs no background of its own. */
  [part~="actions"] {
    --_shown: calc(var(--_x) * var(--_toward));
    position: absolute;
    inset-block: 0;
    display: flex;
    width: max(0px, var(--_shown));
    overflow: clip;
  }
  [part~="actions-start"] { inset-inline-start: 0; }
  [part~="actions-end"] { --_shown: calc(-1 * var(--_x) * var(--_toward)); inset-inline-end: 0; justify-content: flex-end; }
  /* Letting go now does the last thing, which takes all the room. */
  [data-far] [part~="actions"] ::slotted(:not([full-swipe])) { flex: 0 0 0px; overflow: clip; }
  [data-dragging] :is([part="row"], [part~="actions"]) { transition: none; }
`;
export const swipeForcedColors = `[data-side] [part="row"] { border-inline: 1px solid CanvasText; }`;
