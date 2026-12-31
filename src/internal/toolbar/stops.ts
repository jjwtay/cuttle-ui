/** What the keyboard goes through in a toolbar, and in a ribbon. */
import { showsIn } from "../bar.js";
/** A field is not one of them: it needs the arrows itself. */
const STOPS = "cuttle-button, cuttle-toggle, a[href], button";
/** The fields that a ribbon can have, and that do nothing with left and right. */
const SIMPLE = "cuttle-select, cuttle-checkbox, cuttle-switch, cuttle-file-field";
/** Those that need all arrow keys themselves. */
const TYPING =
  "cuttle-text-field, cuttle-textarea, cuttle-combobox, cuttle-date-picker, cuttle-date-range-picker, cuttle-time-picker, cuttle-date-time-picker, cuttle-color-picker, cuttle-radio-group, cuttle-slider, input, select, textarea";
const FIELDS = `${SIMPLE}, ${TYPING}`;
const DISABLED = ":disabled, [disabled], [disabled] *";

/** All of them, and not what is in a popup that opens from the bar. */
export const stopsOf = (bar: Element): readonly HTMLElement[] =>
  [...bar.querySelectorAll<HTMLElement>(STOPS)].filter((one) => showsIn(bar, one));

/** The commands in a group of a ribbon, with its fields. */
export const commandsOf = (group: Element): readonly HTMLElement[] =>
  [...group.querySelectorAll<HTMLElement>(`cuttle-ribbon-item, ${STOPS}, ${FIELDS}`)].filter(
    (one) => showsIn(group, one),
  );
/** Whether it is a field, that Tab always goes to. */
export const isField = (stop: HTMLElement): boolean => stop.matches(FIELDS);
/** Whether it needs left and right itself. */
export const needsArrows = (stop: HTMLElement): boolean => stop.matches(TYPING);

/** Whether it can have the focus now. */
export const isUsable = (stop: HTMLElement): boolean =>
  !stop.matches(DISABLED) && stop.getClientRects().length > 0;

/** The element around our button has no role, so the real button inside has to be told. */
const isOurs = (stop: HTMLElement): stop is HTMLElement & { tabStop: boolean } =>
  stop.matches("cuttle-button, cuttle-ribbon-item");
/** A toggle is no button of the browser. Its group says how Tab goes to it, outside of a bar. */
const isToggle = (stop: HTMLElement): boolean => stop.localName === "cuttle-toggle";

/** Lets Tab go to it, or not. */
export const setReachable = (stop: HTMLElement, reachable: boolean): void => {
  // Tab goes to every field.
  if (isField(stop)) return;
  if (isOurs(stop)) stop.tabStop = reachable;
  else if (!reachable) stop.tabIndex = -1;
  else if (isToggle(stop)) stop.tabIndex = 0;
  else stop.removeAttribute("tabindex");
};
/** Leaves alone what is no longer in the bar. */
export const release = (stop: HTMLElement): void => {
  if (!isToggle(stop)) setReachable(stop, true);
};
