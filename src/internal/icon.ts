/** The icons that components show by themselves. A page can replace each of them. */
import { html } from "./lit.js";

/**
 * An icon as a part, with a slot of the same name for another one. It is hidden from screen
 * readers, so another icon does not change the name of anything.
 */
export const icon = (part: string, path: string): unknown =>
  html`<span part=${part} class="icon" aria-hidden="true">${iconSlot(part, path)}</span>`;

/** Only the drawing. */
export const svg = (path: string): unknown =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${path} /></svg>`;

/** Only the slot of an icon, with our own one in it. */
export const iconSlot = (name: string, path: string): unknown =>
  html`<slot name=${name}>${svg(path)}</slot>`;

/** For every component. The size and the color are those of the part. */
export const iconStyles = `
  .icon {
    display: inline-flex;
    flex: none;
    width: 1.25em;
    height: 1.25em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  .icon svg, .icon ::slotted(*) { display: block; width: 100%; height: 100%; }
`;
