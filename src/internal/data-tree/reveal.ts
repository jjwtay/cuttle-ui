/** Shows the reader where a row of a data tree is. */
import { isInView, scrollToRow } from "../scrolling.js";
import type { CuttleDataTreeItem } from "./data-tree-item.js";

/** How long a row shows that the app went to it, in milliseconds. */
const FOUND_TIME = 1500;
const timers = new WeakMap<CuttleDataTreeItem, ReturnType<typeof setTimeout>>();

/** Puts a row in view when it is not, and marks it for a moment. */
export const reveal = (item: CuttleDataTreeItem): void => {
  const row = item.shadowRoot?.querySelector('[part="row"]');
  const below = row ? Number.parseFloat(getComputedStyle(row).scrollMarginBottom) || 0 : 0;
  // At the very edge, the reader would not see what is beside it.
  if (row && !isInView(row, below)) scrollToRow(item, "center");
  clearTimeout(timers.get(item));
  item.isFound = true;
  timers.set(
    item,
    setTimeout(() => {
      item.isFound = false;
    }, FOUND_TIME),
  );
};
