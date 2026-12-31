/** What a page says with `aria-` on one of our buttons, for the real button inside it. */
import { nothing } from "./lit.js";

/** Belong on the real button, since the element around it has no role. */
export const ARIA_ATTRIBUTES = [
  "aria-label",
  "aria-description",
  "aria-expanded",
  "aria-haspopup",
  "aria-pressed",
  "aria-current",
] as const;

/** What the page says with one of them. */
export const ariaOf = (host: Element, name: (typeof ARIA_ATTRIBUTES)[number]): unknown =>
  host.getAttribute(name) ?? nothing;

/**
 * Whether a screen reader hears that it is pressed. What the page says goes first. A button that
 * opens something, or is a page, is not pressed.
 */
export const pressedOf = (
  host: Element & { readonly active: boolean },
  /** Whether it was ever active, because then a screen reader also hears that it is not. */
  goesOnAndOff: boolean,
): unknown => {
  const given = host.getAttribute("aria-pressed");
  if (given !== null) return given;
  const other = host.hasAttribute("aria-expanded") || host.hasAttribute("aria-current");
  return goesOnAndOff && !other ? String(host.active) : nothing;
};
