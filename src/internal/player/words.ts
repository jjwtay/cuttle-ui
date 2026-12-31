/** The times and the speeds of the player as text. Has no DOM, so that it can be tested by itself. */
import { clockAt } from "../time/days.js";
import { DAY, MONTH, YEAR } from "./ticks.js";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const UNITS = [
  ["day", DAY],
  ["hour", 60 * MINUTE],
  ["minute", MINUTE],
  ["second", SECOND],
] as const;

/** The largest unit that needs no fraction, and how many of it. */
const inUnits = (length: number): readonly [unit: string, count: number] => {
  const [unit, size] = UNITS.find(([, one]) => length >= one && length % one === 0) ?? [
    "second",
    SECOND,
  ];
  return [unit, length / size];
};

/** How much time goes by in a second, such as `30 minutes per second` or `30 min/s`. */
export const speedText = (
  speed: number,
  language: string,
  unitDisplay: "long" | "short",
): string => {
  const [unit, count] = inUnits(speed * SECOND);
  return new Intl.NumberFormat(language, {
    style: "unit",
    unit: `${unit}-per-second`,
    unitDisplay,
  }).format(count);
};

/** A length of time, such as `3 hours`. */
export const spanText = (length: number, language: string): string => {
  const [unit, count] = inUnits(length);
  return new Intl.NumberFormat(language, { style: "unit", unit, unitDisplay: "long" }).format(
    count,
  );
};

/** Whether the time needs seconds. Without them a slow clock would seem to stand still. */
export const needsSeconds = ({
  step,
  speed,
}: {
  readonly step: number;
  readonly speed: number;
}): boolean => step % MINUTE !== 0 || speed < MINUTE / SECOND;

/** Making one takes long, and the clock needs one in every frame. */
const formats = new Map<string, Intl.DateTimeFormat>();
const formatOf = (language: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const key = JSON.stringify([language, options]);
  const known = formats.get(key);
  if (known) return known;
  const made = new Intl.DateTimeFormat(language, options);
  formats.set(key, made);
  return made;
};

/** How to write a time. */
export interface TimeWords {
  readonly language: string;
  readonly zone: string;
  readonly seconds: boolean;
}

/** The day and the time, such as `29 Dec 2026, 14:30`. */
export const timeText = (time: number, { language, zone, seconds }: TimeWords): string =>
  Number.isFinite(time)
    ? formatOf(language, {
        timeZone: zone,
        dateStyle: "medium",
        timeStyle: seconds ? "medium" : "short",
      }).format(time)
    : "";
/** The same in two, to break the line between them. A language that has the time first stays whole. */
export const timeParts = (time: number, words: TimeWords): readonly string[] => {
  const text = timeText(time, words);
  const { language, zone, seconds } = words;
  const last = Number.isFinite(time)
    ? formatOf(language, { timeZone: zone, timeStyle: seconds ? "medium" : "short" }).format(time)
    : "";
  return last && text.endsWith(last) ? [text.slice(0, -last.length), last] : [text];
};

/** A time on the timeline: only what differs from the one before it. */
export const tickText = (
  time: number,
  {
    language,
    zone,
    step,
  }: { readonly language: string; readonly zone: string; readonly step: number },
): string => {
  const isMidnight = clockAt(time, zone) % DAY === 0;
  const options: Intl.DateTimeFormatOptions =
    step >= YEAR
      ? { year: "numeric" }
      : step >= MONTH
        ? { month: "short", year: "numeric" }
        : step >= DAY || isMidnight
          ? { day: "numeric", month: "short" }
          : { hour: "2-digit", minute: "2-digit", ...(step < MINUTE && { second: "2-digit" }) };
  return formatOf(language, { timeZone: zone, ...options }).format(time);
};
