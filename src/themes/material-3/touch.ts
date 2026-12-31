/** What a finger moves in Material 3, from the tokens of `sheet-bottom` and `carousel-item`. */
import { mix } from "../../internal/css.js";
import { touchCss } from "../touch.js";

/** For a row to swipe, pulling to load again, a sheet and a carousel. */
export const touch: ReturnType<typeof touchCss> = touchCss({
  corner: "28px",
  fill: mix("var(--cuttle-color-surface-raised)", "40%", "var(--cuttle-color-surface)"),
  edge: "box-shadow: var(--cuttle-shadow-1);",
  pad: 24,
  title: "font-size: 1.375rem; font-weight: 400; line-height: 1.75rem;",
  close: "border-radius: 50%; color: var(--cuttle-color-on-surface-muted); font-size: 1.2rem;",
});
