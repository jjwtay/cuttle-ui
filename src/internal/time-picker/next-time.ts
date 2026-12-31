/** Another time than the chosen one: one step later, or with another number. Has no DOM. */
import type { TimeColumnOptions } from "./time-columns.js";
import { numbersOf, timeOf } from "./times.js";

/** What can be chosen. */
export type TimeRules = Pick<
  TimeColumnOptions,
  "value" | "start" | "limits" | "isAllowed" | "minuteStep" | "secondStep"
>;
/** What a number stands for. */
export type NumberUnit = "hour" | "minute" | "second";

const UNITS: readonly NumberUnit[] = ["hour", "minute", "second"];
const DAY = 86_400;
const secondsOf = (time: string): number => {
  const [hour, minute, second] = numbersOf(time);
  return hour * 3600 + minute * 60 + second;
};
const inDay = (seconds: number): number => ((seconds % DAY) + DAY) % DAY;

/** The next multiple of a step in the unit above it, as 15:00 after 14:55, or after 14:50 with 25. */
const nextStep = (now: number, { unit, step, by }: { unit: number; step: number; by: 1 | -1 }) => {
  const whole = unit * 60;
  const start = Math.floor(now / whole) * whole;
  const size = Math.max(1, Math.min(60, Math.floor(step) || 1)) * unit;
  const place = (now - start) / size;
  if (by > 0) return start + Math.min((Math.floor(place) + 1) * size, whole);
  if (place > 0) return start + (Math.ceil(place) - 1) * size;
  return start - whole + (Math.ceil(whole / size) - 1) * size;
};

/** One step later or earlier, over the end of the hour and the day. Empty when nothing is allowed. */
export const nextTime = (
  { value, start, limits, isAllowed, minuteStep, secondStep }: TimeRules,
  unit: NumberUnit,
  by: 1 | -1,
): string => {
  if (value === "") return isAllowed(start) ? start : "";
  const now = secondsOf(value);
  const at = (seconds: number): string => {
    const time = inDay(seconds);
    return timeOf(
      Math.floor(time / 3600),
      Math.floor(time / 60) % 60,
      secondStep === undefined ? undefined : time % 60,
    );
  };
  const next =
    unit === "hour"
      ? now + by * 3600
      : unit === "minute"
        ? // The seconds stay.
          nextStep(now - (now % 60), { unit: 60, step: minuteStep, by }) + (now % 60)
        : nextStep(now, { unit: 1, step: secondStep ?? 1, by });
  const away = (time: string): number => inDay((secondsOf(time) - now) * by) || DAY;
  return (
    [at(next), ...limits]
      .filter((time) => isAllowed(time))
      .toSorted((one, other) => away(one) - away(other))[0] ?? ""
  );
};

/** The time with another number, or the limit in it. Empty when that is not allowed. */
export const timeWith = (
  { value, start, limits, isAllowed, secondStep }: TimeRules,
  unit: NumberUnit,
  to: number,
): string => {
  if (!Number.isInteger(to) || to < 0 || to > (unit === "hour" ? 23 : 59)) return "";
  const at = UNITS.indexOf(unit);
  const now = numbersOf(value || start);
  const [hour, minute, second] = now.with(at, to) as [number, number, number];
  const isSame = (time: string): boolean =>
    numbersOf(time).every(
      (number, index) => index > at || number === [hour, minute, second][index],
    );
  const time = timeOf(hour, minute, secondStep === undefined ? undefined : second);
  return [time, ...limits].find((one) => isSame(one) && isAllowed(one)) ?? "";
};
