/** Lets a theme style something by which of its slots are used. */

/** For `slotchange`: sets `data-has-<slot>` on an element of the component when the slot is used. */
export const flagSlot = (event: Event, base: Element | null | undefined): void => {
  const slot = event.target as HTMLSlotElement;
  const used = slot
    .assignedNodes()
    .some((node) => node instanceof Element || node.textContent?.trim() !== "");
  base?.toggleAttribute(`data-has-${slot.name || "content"}`, used);
};
