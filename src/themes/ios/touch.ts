/** What a finger moves in iOS 26: a sheet with large corners, and a list that makes room while it loads. */
import { ink, mix } from "../../internal/css.js";
import { glass } from "./glass.js";
import { touchCss } from "../touch.js";

/** For a row to swipe, pulling to load again, a sheet and a carousel. */
export const touch: ReturnType<typeof touchCss> = touchCss({
  corner: "34px",
  // In the dark a sheet is lighter than the page.
  fill: mix(
    "var(--cuttle-color-surface-raised)",
    "calc(100% * (var(--cuttle-color-tint-scale) - 1))",
    "var(--cuttle-color-surface)",
  ),
  edge: "box-shadow: var(--cuttle-shadow-4);",
  pad: 20,
  // The item draws the line from its text on, and this goes on over the three dots.
  row: `
    [data-listed] [part="menu"] { position: relative; display: grid; align-items: center; align-self: stretch; }
    :host(:not(:first-child)) [data-listed] [part="content"] { --_row-line: 1px; }
    :host(:not(:first-child)) [data-listed] [part="menu"]::before {
      position: absolute;
      inset: 0 0 auto;
      height: 1px;
      background-color: var(--cuttle-color-border);
      content: "";
    }
  `,
  title: "font-size: 1.375rem; font-weight: 700; line-height: 1.75rem;",
  close: `border-radius: 50%; background-color: ${ink("calc(8% * var(--cuttle-color-tint-scale))")}; font-size: 1.25rem;`,
  makesRoom: true,
  circle: "background: none; color: var(--cuttle-color-on-surface-muted);",
  arrow: `border-radius: 50%; ${glass("70%", "var(--cuttle-shadow-2)")}`,
});
