/** The bars of an app: in a skinny one, the buttons are extra small without the page saying so. */
import { CuttleElement } from "./element.js";

/** How high or wide a bar is. `small` is a skinny one. */
export type BarSize = "small" | "medium";

const BARS = "cuttle-app-bar";
const FOLLOWERS = "cuttle-button, cuttle-toggle-group";
/** What opens has room of its own. Only the button that opens it is in the bar. */
const OPENING = "cuttle-dialog, cuttle-drawer, cuttle-menu, cuttle-popover";

/** Whether an element shows in the bar itself, and not in something that opens from it. */
const showsIn = (bar: Element, element: Element): boolean => {
  let inner = element;
  for (let outer = inner.parentElement; outer && inner !== bar; outer = inner.parentElement) {
    if (outer.matches(OPENING) && inner.slot !== "trigger") return false;
    inner = outer;
  }
  return true;
};

/**
 * The size that a button in a bar is drawn with. One with the standard size does not fit in a
 * skinny bar. With another size, the page has chosen it.
 */
export const sizeInBar = <Size extends string>(
  element: Element,
  size: Size,
): Size | "extra-small" => {
  if (size !== "medium") return size;
  const bar = element.closest(BARS);
  return bar?.getAttribute("size") === "small" && showsIn(bar, element) ? "extra-small" : size;
};

/** Draws the buttons in a bar again, when its size has changed. */
export const barResized = (bar: Element): void => {
  for (const one of bar.querySelectorAll(FOLLOWERS))
    if (one instanceof CuttleElement) one.requestUpdate();
};
