/** The bars of an app, and what is in them follows without the page saying so. */
import { CuttleElement } from "./element.js";
import type { Side } from "./popup/position.js";

/** How high or wide a bar is. `small` is a skinny one. */
export type BarSize = "small" | "medium";
/** The side of the page that a toolbar is at. */
export type ToolbarSide = "start" | "end" | "top" | "bottom";

const TOOLBAR = "cuttle-toolbar";
/** Only what is in its slot `end` is in the bar. The rest shows above it. */
const PLAYER = "cuttle-player";
/** Always skinny. */
const RIBBON = "cuttle-ribbon";
const BARS = `cuttle-app-bar, ${TOOLBAR}, ${PLAYER}, ${RIBBON}`;
const FIELDS =
  "text-field, select, combobox, date-picker, date-range-picker, time-picker, date-time-picker, color-picker, textarea, file-field";
const FOLLOWERS = `button, toggle-group, ${FIELDS}`.replaceAll(/[\w-]+/g, "cuttle-$&");
/** What opens has room of its own. Only the button that opens it is in the bar. */
const OPENING = "cuttle-dialog, cuttle-drawer, cuttle-menu, cuttle-popover";

/** Whether an element shows in the bar itself, and not in something that opens from it. */
export const showsIn = (bar: Element, element: Element): boolean => {
  let inner = element;
  for (let outer = inner.parentElement; outer && inner !== bar; outer = inner.parentElement) {
    if (outer.matches(OPENING) && inner.slot !== "trigger") return false;
    if (outer.matches(PLAYER) && inner.slot !== "end") return false;
    inner = outer;
  }
  return true;
};
/** The bar that an element is in, of these. */
const barOf = (element: Element, bars: string): Element | undefined => {
  const bar = element.closest(bars);
  return bar && showsIn(bar, element) ? bar : undefined;
};

/**
 * The size that a button or a field in a bar is drawn with. One with the standard size does not fit in a
 * skinny bar, and the buttons of a player are small. With another size, the page has chosen it.
 */
export const sizeInBar = <Size extends string>(
  element: Element,
  size: Size,
): Size | "small" | "extra-small" => {
  if (size !== "medium") return size;
  const bar = barOf(element, BARS);
  if (bar?.getAttribute("size") === "small" || bar?.matches(RIBBON)) return "extra-small";
  return bar?.matches(PLAYER) ? "small" : size;
};

/** The side of the toolbar that an element is in. */
export const toolbarSideOf = (element: Element): ToolbarSide | undefined => {
  const bar = barOf(element, TOOLBAR);
  return bar && ((bar.getAttribute("side") ?? "start") as ToolbarSide);
};
/** Whether what is in a bar lies under each other. */
export const isStacked = (element: Element): boolean => {
  const side = toolbarSideOf(element);
  return side === "start" || side === "end";
};
/**
 * The side that a popup opens to. From a toolbar that is to the inside of the page. With another
 * side than the standard one, the page has chosen it.
 */
export const sideInBar = (element: Element, side: Side, standard: Side): Side => {
  const at = side === standard ? toolbarSideOf(element) : undefined;
  if (at === undefined) return side;
  if (at === "top") return "bottom";
  if (at === "bottom") return "top";
  return (at === "start") === (getComputedStyle(element).direction === "rtl") ? "left" : "right";
};

/** Draws what is in a bar again, when the bar has changed. */
export const barChanged = (bar: Element): void => {
  for (const one of bar.querySelectorAll(FOLLOWERS))
    if (one instanceof CuttleElement) one.requestUpdate();
};
