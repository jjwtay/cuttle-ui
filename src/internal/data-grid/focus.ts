/** Finds what can have the focus in a widget, also inside its shadow root. */

const FOCUSABLE =
  "a[href], button, input, select, textarea, summary, [contenteditable]:not([contenteditable='false']), [tabindex]";

/** Everything in a widget that can have the focus, in the order of the page. */
export const focusableIn = (element: Element): readonly HTMLElement[] => {
  const inside = [...(element.shadowRoot?.children ?? []), ...element.children];
  const isUsable =
    element instanceof HTMLElement &&
    element.matches(FOCUSABLE) &&
    !element.matches(":disabled") &&
    element.checkVisibility({ visibilityProperty: true });
  return [...(isUsable ? [element] : []), ...inside.flatMap(focusableIn)];
};

/** What has the focus, also inside shadow roots. */
export const focused = (): Element | null => {
  let element = document.activeElement;
  while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement;
  return element;
};
