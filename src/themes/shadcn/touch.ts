/** What a finger moves in shadcn/ui, from `drawer.tsx`, `carousel.tsx` and `sonner.tsx`. */
import { ink } from "../../internal/css.js";
import { touchCss } from "../touch.js";

/** For a row to swipe, pulling to load again, a sheet and a carousel. */
export const touch: ReturnType<typeof touchCss> = touchCss({
  corner: "var(--cuttle-radius-container)",
  fill: "var(--cuttle-color-surface)",
  edge: "border-top: 1px solid var(--cuttle-color-border); box-shadow: var(--cuttle-shadow-4);",
  pad: 16,
  title: "font-size: 1rem; font-weight: 600; line-height: 1.5rem;",
  close: `border-radius: 6px; color: ${ink("70%")}; font-size: 0.9rem;`,
  arrow: `
    border: 1px solid var(--cuttle-border-control);
    border-radius: 50%;
    background-color: var(--cuttle-color-surface);
    font-size: 1.125rem;`,
});
