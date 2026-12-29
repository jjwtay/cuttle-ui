/** Periods: two days that belong together. Has no DOM, so that it can be tested by itself. */
import { addDays, isDay, lengthOf, today } from "../calendar/dates.js";

/** How long a period can be, in days. */
export interface Lengths {
  readonly min?: number | undefined;
  readonly max?: number | undefined;
}

/** Whether a period is as long as it has to be. */
export const isLengthAllowed = (first: string, last: string, { min, max }: Lengths): boolean => {
  const length = lengthOf(first, last);
  return length >= (min || 1) && length <= (max || Infinity);
};
/** Says which lengths are allowed: `2–14`, `≥ 2` or `≤ 14`. */
export const writeLengths = ({ min, max }: Lengths): string =>
  min && max ? `${min}–${max}` : min ? `≥ ${min}` : `≤ ${max}`;

/** A day, or a number of days from today, as `-29`. Empty when it is neither. */
export const dayFrom = (text: string, now = today()): string => {
  if (isDay(text)) return text;
  return /^[+-]?\d{1,5}$/.test(text) ? addDays(now, Number(text)) : "";
};
