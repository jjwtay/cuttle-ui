/**
 * Days with a time, as `2026-12-30T14:30` or `2026-12-30T14:30:15`. As the days of the calendar they
 * have no time zone, and can be compared as text. Has no DOM, so that it can be tested by itself.
 */
import { dayPattern, isDay, readDay, today, writeDay } from "../calendar/dates.js";
import { isTime, readTime, timeOf, timePattern, writeTime } from "../time-picker/times.js";

const MINUTE_MS = 60_000;
const MOMENT = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::([0-5]\d))?$/;

/** The day of a moment. */
export const dayOfMoment = (moment: string): string => moment.slice(0, "2026-12-30".length);
/** The time of a moment. */
export const timeOfMoment = (moment: string): string => moment.slice("2026-12-30T".length);
/** A day and a time together. */
export const momentOf = (day: string, time: string): string => `${day}T${time}`;

/**
 * A moment with seconds or without them, so that several can be compared, or an empty text when it
 * is none. `isFirst` is for the first one that is allowed: without its seconds that is too early.
 */
export const inPrecision = (text: string, seconds: boolean, isFirst = false): string => {
  const [, day = "", time = "", second = "00"] = MOMENT.exec(text) ?? [];
  if (!isDay(day) || !isTime(time)) return "";
  const moment = momentOf(day, time);
  if (seconds) return `${moment}:${second}`;
  if (!isFirst || second === "00") return moment;
  const next = new Date(Date.parse(`${moment}:00Z`) + MINUTE_MS);
  return next.toISOString().slice(0, moment.length);
};
/** This moment, where the reader is. */
export const momentNow = (seconds: boolean, now: Date = new Date()): string =>
  momentOf(
    today(now),
    timeOf(now.getHours(), now.getMinutes(), seconds ? now.getSeconds() : undefined),
  );

/** A moment as people write it in a language, such as `30/12/2026 14:30`. */
export const writeMoment = (moment: string, locale: string): string =>
  `${writeDay(dayOfMoment(moment), locale)} ${writeTime(timeOfMoment(moment), locale)}`;
/** How to write one. */
export const momentPattern = (locale: string, seconds: boolean): string =>
  `${dayPattern(locale)} ${timePattern(locale, seconds)}`;

/** Such as `2026 14`, where the year belongs to the day. */
const STARTS_WITH_YEAR = /^\d{4}\D+\d/;
/** Reads what a person wrote: a day and then a time, both as our two pickers read them. */
export const readMoment = (text: string, locale: string, seconds: boolean): string | undefined => {
  const trimmed = text.trim();
  if (MOMENT.test(trimmed)) {
    const moment = inPrecision(trimmed, seconds);
    // One with seconds that would get lost is not what the field is for.
    return inPrecision(moment, true) === inPrecision(trimmed, true) && moment ? moment : undefined;
  }
  // The end of a day is not a time, as the year in `30 12 2026`.
  if (readDay(trimmed, locale) !== undefined) return undefined;
  for (const { index } of trimmed.matchAll(/[\s,]+/g)) {
    const after = trimmed.slice(index).replace(/^[\s,]+/, "");
    if (STARTS_WITH_YEAR.test(after)) continue;
    const [day, time] = [
      readDay(trimmed.slice(0, index), locale),
      readTime(after, locale, seconds),
    ];
    if (day !== undefined && time !== undefined) return momentOf(day, time);
  }
  return undefined;
};
