/** What a finger moves in Material UI. The sheet looks like its `SwipeableDrawer`. */
import { mix } from "../../internal/css.js";
import { touchCss } from "../touch.js";

/** For a row to swipe, pulling to load again, a sheet and a carousel. */
export const touch: ReturnType<typeof touchCss> = touchCss({
  corner: "8px",
  fill: mix("white", "16%", "var(--cuttle-color-surface)"),
  edge: "box-shadow: var(--cuttle-shadow-4);",
  pad: 16,
  title: "font-size: 1.25rem; font-weight: 500; line-height: 1.6; letter-spacing: 0.0075em;",
  close: "border-radius: 50%; color: var(--cuttle-color-on-surface-muted); font-size: 1.2rem;",
});
