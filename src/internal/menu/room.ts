/** Measures whether a submenu fits beside the item that it belongs to. */

/** The room between a submenu and the edge of the window, and its item. */
const AROUND = 16;

/** The width that a popup gets, also while it is closed. */
const widthOf = (popup: HTMLElement): number => {
  const { style } = popup;
  const before = style.cssText;
  style.minWidth = "";
  // Nobody sees this: it is taken back before the browser draws.
  if (!popup.matches(":popover-open")) {
    style.display = "block";
    style.visibility = "hidden";
  }
  const width = popup.offsetWidth;
  style.cssText = before;
  return width;
};

/** Whether there is room for it on one of the sides of its item. */
export const fitsBeside = (popup: HTMLElement, item: Element): boolean => {
  const { left, right } = item.getBoundingClientRect();
  const room = Math.max(left, document.documentElement.clientWidth - right);
  return widthOf(popup) + AROUND <= room;
};
