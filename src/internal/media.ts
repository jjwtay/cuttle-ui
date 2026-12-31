/** What the device of the reader is like. */

/** Whether it is a phone: a small screen that is touched. */
export const isPhone = (): boolean =>
  matchMedia("(max-width: 600px) and (pointer: coarse)").matches;
/** Whether the reader touches the screen, so that a field to type in opens a keyboard over it. */
export const isTouched = (): boolean => matchMedia("(pointer: coarse)").matches;
/** Whether the reader has asked for less motion. */
export const isCalm = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;
