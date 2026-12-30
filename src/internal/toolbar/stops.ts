/** What the keyboard goes through in a toolbar. */
import { showsIn } from "../bar.js";
import type { CuttleButton } from "../button/button.js";

/** A field is not one of them: it needs the arrows itself. */
const STOPS = "cuttle-button, cuttle-toggle, a[href], button";
const DISABLED = ":disabled, [disabled], [disabled] *";

/** All of them, and not what is in a popup that opens from the bar. */
export const stopsOf = (bar: Element): readonly HTMLElement[] =>
  [...bar.querySelectorAll<HTMLElement>(STOPS)].filter((one) => showsIn(bar, one));

/** Whether it can have the focus now. */
export const isUsable = (stop: HTMLElement): boolean =>
  !stop.matches(DISABLED) && stop.getClientRects().length > 0;

/** The element around our button has no role, so the real button inside has to be told. */
const isOurs = (stop: HTMLElement): stop is CuttleButton => stop.localName === "cuttle-button";
/** A toggle is no button of the browser. Its group says how Tab goes to it, outside of a bar. */
const isToggle = (stop: HTMLElement): boolean => stop.localName === "cuttle-toggle";

/** Lets Tab go to it, or not. */
export const setReachable = (stop: HTMLElement, reachable: boolean): void => {
  if (isOurs(stop)) stop.tabStop = reachable;
  else if (!reachable) stop.tabIndex = -1;
  else if (isToggle(stop)) stop.tabIndex = 0;
  else stop.removeAttribute("tabindex");
};
/** Leaves alone what is no longer in the bar. */
export const release = (stop: HTMLElement): void => {
  if (!isToggle(stop)) setReachable(stop, true);
};
