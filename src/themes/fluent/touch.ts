/** What a finger moves in Fluent, from the styles of its drawer and carousel. */
import { touchCss } from "../touch.js";

/** For a row to swipe, pulling to load again, a sheet and a carousel. */
export const touch: ReturnType<typeof touchCss> = touchCss({
  corner: "var(--cuttle-radius-container)",
  edge: "box-shadow: var(--cuttle-shadow-4);",
  pad: 24,
  title: "font-size: 1.25rem; font-weight: var(--cuttle-font-weight-strong); line-height: 1.75rem;",
  close: "border-radius: 4px; font-size: 1rem;",
  arrow: `
    border-radius: var(--cuttle-radius-control);
    background-color: var(--cuttle-color-surface-raised);
    box-shadow: var(--cuttle-shadow-2);
    font-size: 1.25rem;`,
});
