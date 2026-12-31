/** Which of its slots a component has something in, and what that says. */

/** For `slotchange`: sets `data-has-<slot>` on an element of the component when the slot is used. */
export const flagSlot = (event: Event, base: Element | null | undefined): void => {
  const slot = event.target as HTMLSlotElement;
  const used = slot
    .assignedNodes()
    .some((node) => node instanceof Element || node.textContent?.trim() !== "");
  base?.toggleAttribute(`data-has-${slot.name || "content"}`, used);
};

/** Whether something shows in an element, also when that has a slot in it, or a component. */
export const shownIn = (outer: Element, node: Node): boolean => {
  let inner: Node | null = node;
  while (inner && inner !== outer)
    inner =
      (inner instanceof Element ? inner.assignedSlot : null) ??
      inner.parentNode ??
      (inner instanceof ShadowRoot ? inner.host : null);
  return inner !== null;
};

/** The text in the slot without a name. Frameworks leave comments there, which are no text. */
export const defaultText = (host: Element): string =>
  [...host.childNodes]
    .filter((node) => !(node instanceof Comment || (node instanceof Element && node.slot)))
    .map((node) => node.textContent)
    .join("")
    .trim();
