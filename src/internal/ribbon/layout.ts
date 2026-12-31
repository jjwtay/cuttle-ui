/** The ribbon that something is in, and what it says about how that looks. */
import { CuttleElement } from "../element.js";

/** `full` has large commands and names of groups, `line` is one line, and `tabs` only the tabs. */
export type RibbonLayout = "full" | "line" | "tabs";

/** What the elements in a ribbon need to know of it. */
interface Ribbon extends Element {
  /** Whether its commands are in one line, also when they only show over the page. */
  readonly isLine: boolean;
}

/** The ribbon around an element, also around one of ours inside another one. */
const ribbonOf = (element: Element): Ribbon | null => {
  const around = element.closest<Ribbon>("cuttle-ribbon");
  const root = element.getRootNode();
  return around ?? (root instanceof ShadowRoot ? ribbonOf(root.host) : null);
};
/** Whether an element is in a ribbon with its commands in one line. */
export const isInLine = (element: Element): boolean => ribbonOf(element)?.isLine ?? false;

/** Draws what is in a ribbon again, when it has another layout. */
export const layoutChanged = (ribbon: Element): void => {
  for (const one of ribbon.querySelectorAll(
    "cuttle-ribbon-tab, cuttle-ribbon-group, cuttle-ribbon-item",
  ))
    if (one instanceof CuttleElement) one.requestUpdate();
};
/** Tells the ribbon around a tab that the tab has changed. */
export const tabChanged = (tab: Element): void => {
  const ribbon = tab.closest("cuttle-ribbon");
  if (ribbon instanceof CuttleElement) ribbon.requestUpdate();
};
