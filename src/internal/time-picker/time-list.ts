/** What is in the one list with whole times. Has no DOM, so that it can be tested by itself. */
import type { TimeColumn, TimeColumnOptions } from "./time-columns.js";
import { halvesOf, timeOf, writeTime } from "./times.js";

/** What the list follows. All times have seconds when `start` has them. */
export interface TimeListOptions extends Pick<
  TimeColumnOptions,
  "value" | "start" | "limits" | "isAllowed" | "locale"
> {
  /** The minutes between two times. */
  readonly step: number;
  readonly name: string;
}

const DAY = 1440;

/** The list. It only has what is allowed, and the limits too, also when they are between two steps. */
export const timeList = ({
  value,
  start,
  limits,
  isAllowed,
  locale,
  step,
  name,
}: TimeListOptions): TimeColumn => {
  const minutes = Math.max(1, Math.min(DAY, Math.floor(step) || 1));
  const seconds = start.length > "00:00".length ? 0 : undefined;
  const steps = Array.from({ length: Math.ceil(DAY / minutes) }, (_, index) =>
    timeOf(Math.floor((index * minutes) / 60), (index * minutes) % 60, seconds),
  );
  const times = [...new Set([...steps, ...limits])].filter((time) => isAllowed(time)).toSorted();
  const isShort = halvesOf(locale) !== undefined;
  const written = (time: string): string => {
    // Only a limit can have seconds that say something.
    const text = writeTime(time.endsWith(":00") && seconds === 0 ? time.slice(0, 5) : time, locale);
    return isShort ? text.replace(/(^|\D)0(?=\d:)/, "$1") : text;
  };
  const cells = times.map((time, index) => ({
    label: written(time),
    time,
    value: index,
    selected: time === value,
  }));
  const before = times.findLastIndex((time) => time <= (value || start));
  return { unit: "time", name, cells, reachable: Math.max(before, Math.min(0, cells.length - 1)) };
};
