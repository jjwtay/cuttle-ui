/** What a finger moves in Bootstrap. The sheet looks like its `offcanvas` at the bottom, and the arrows like its `carousel`. */
import { ink } from "../../internal/css.js";
import { touchCss } from "../touch.js";

/** For a row to swipe, pulling to load again, a sheet and a carousel. */
export const touch: ReturnType<typeof touchCss> = touchCss({
  corner: "var(--cuttle-radius-container)",
  edge: "border-top: var(--cuttle-border-width) solid var(--cuttle-color-border); box-shadow: var(--cuttle-shadow-2);",
  pad: 16,
  row: `
    [data-listed] [part="content"] { --_row-line: 0; }
    :host(:not(:last-child)) [data-listed] [part="row"] { border-bottom: var(--cuttle-border-width) solid var(--cuttle-color-border); }
  `,
  title: "font-size: 1.25rem; font-weight: 500; line-height: 1.5;",
  close: `border-radius: 6px; color: ${ink("60%")}; font-size: 1.1rem;`,
});
