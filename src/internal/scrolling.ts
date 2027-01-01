/** What an element scrolls in, also outside the shadow root that it is in. */

const outerOf = (element: Element): Element | null => {
  const root = element.getRootNode();
  return (
    element.assignedSlot ?? element.parentElement ?? (root instanceof ShadowRoot ? root.host : null)
  );
};
/** Everything around an element that can scroll up and down now, from the inside out. */
export const scrollersOf = (element: Element): readonly Element[] => {
  const { body, documentElement, scrollingElement } = document;
  const found: Element[] = [];
  for (let outer = outerOf(element); outer; outer = outerOf(outer)) {
    // Those two are the page itself.
    if (outer === body || outer === documentElement) break;
    if (
      outer.scrollHeight > outer.clientHeight &&
      ["auto", "scroll"].includes(getComputedStyle(outer).overflowY)
    )
      found.push(outer);
  }
  return scrollingElement ? [...found, scrollingElement] : found;
};

/** Whether all of its height is in view. `below` is how much is covered at the bottom, in pixels. */
export const isInView = (element: Element, below: number): boolean => {
  const { bottom, top } = element.getBoundingClientRect();
  return scrollersOf(element).every((scroller, at) => {
    const isPage = scroller === document.scrollingElement;
    const frame = isPage ? { top: 0, bottom: innerHeight } : scroller.getBoundingClientRect();
    // Only what is closest to it has something at its bottom.
    return top >= frame.top - 1 && bottom <= frame.bottom - (at === 0 ? below : 0) + 1;
  });
};

/** Scrolls so that it is at this height on the screen again, as far as that is possible. */
export const keepAt = (element: Element, top: number): void => {
  const by = element.getBoundingClientRect().top - top;
  if (by) scrollersOf(element)[0]?.scrollBy({ top: by, behavior: "instant" });
};

/** Puts the row of an item of a tree in view, without the rows in it. */
export const scrollToRow = (item: Element, block: ScrollLogicalPosition): void => {
  const row = item.shadowRoot?.querySelector('[part="row"]');
  row?.scrollIntoView({ block, inline: "nearest" });
};
