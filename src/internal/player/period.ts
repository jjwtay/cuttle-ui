/** The period of the player. Has no DOM, so that it can be tested by itself. */
import { clockAt } from "../time/days.js";
import { timeAtClock } from "../time/moments-in.js";

/** The time between two timestamps. */
export interface Period {
  readonly start: number;
  readonly end: number;
}
/** What a period can be. */
export interface PeriodLimits {
  readonly min: number;
  readonly max: number;
  /** The shortest one, unless there is less than that. */
  readonly step: number;
  /** Whether both ends move when one goes past the other. */
  readonly isWhole?: boolean;
}

/** The nearest number that is allowed. */
export const within = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

/** The period with another start or another end. The other one stays where it is, when it can. */
export const fitPeriod = (
  { start, end }: Period,
  change: Partial<Period>,
  { min, max, step, isWhole = false }: PeriodLimits,
): Period => {
  const length = end - start;
  if (change.start !== undefined) {
    const last =
      isWhole && change.start > end - step ? within(change.start + length, min, max) : end;
    return { start: within(change.start, min, Math.max(min, last - step)), end: last };
  }
  if (change.end === undefined) return { start, end };
  const first =
    isWhole && change.end < start + step ? within(change.end - length, min, max) : start;
  return { start: first, end: within(change.end, Math.min(max, first + step), max) };
};

/**
 * The nearest time that is a whole number of steps on the clock of the zone. Both ends of all the time
 * can be chosen too, whatever they are.
 */
export const roundIn = (time: number, zone: string, { min, max, step }: PeriodLimits): number => {
  const round = timeAtClock(Math.round(clockAt(time, zone) / step) * step, zone);
  const near = [min, round, max].filter((one) => one >= min && one <= max);
  return near.reduce(
    (best, one) => (Math.abs(one - time) < Math.abs(best - time) ? one : best),
    min,
  );
};

/** How many steps Page up and Page down go. */
const LARGE = 10;
const STEPS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: LARGE,
  PageDown: -LARGE,
};

/** Where a key moves a time to, or `undefined` for another key. */
export const stepFrom = (
  key: string,
  time: number,
  { min, max, step }: PeriodLimits,
): number | undefined => {
  if (key === "Home") return min;
  if (key === "End") return max;
  const steps = STEPS[key];
  return steps === undefined ? undefined : within(time + steps * step, min, max);
};
