/** The round times on the timeline. Has no DOM, so that it can be tested by itself. */
import { clockAt } from "../time/days.js";
import { timeAtClock } from "../time/moments-in.js";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
/** How long a day is. */
export const DAY: number = 24 * HOUR;
/** About how long a month and a year are, to choose by. */
export const MONTH: number = 30 * DAY;
export const YEAR: number = 365 * DAY;

/** The first Monday since 1970, so that weeks start on one. */
const MONDAY = 4 * DAY;
/** What is round for people, shorter than a month. */
const ROUND: readonly number[] = [
  ...[SECOND, MINUTE].flatMap((unit) => [1, 2, 5, 10, 15, 30].map((count) => count * unit)),
  ...[1, 2, 3, 6, 12].map((count) => count * HOUR),
  ...[1, 2, 7].map((count) => count * DAY),
];
/** The same in months, also for years. */
const MONTHS: readonly number[] = [
  1,
  3,
  6,
  ...[1, 10, 100, 1000].flatMap((ten) => [1, 2, 5].map((count) => count * ten * 12)),
];
const lengthOf = (months: number): number => (months < 12 ? months * MONTH : (months / 12) * YEAR);

/** A round time that is at least this long. Nothing is longer than some thousand years. */
export const roundStep = (least: number): number =>
  ROUND.find((step) => step >= least) ??
  lengthOf(MONTHS.find((months) => lengthOf(months) >= least) ?? (MONTHS.at(-1) as number));

/** The first clock after this one that is round, and those that follow. */
function* roundClocks(from: number, step: number): Generator<number> {
  if (step < MONTH) {
    const shift = step === 7 * DAY ? MONDAY : 0;
    for (let clock = Math.ceil((from - shift) / step) * step + shift; ; clock += step) yield clock;
  }
  const months = step < YEAR ? step / MONTH : (step / YEAR) * 12;
  const date = new Date(from);
  const first = Math.floor((date.getUTCFullYear() * 12 + date.getUTCMonth()) / months) * months;
  for (let month = first; ; month += months) yield new Date(0).setUTCFullYear(0, month, 1);
}

/** What to choose the times for. */
export interface TickOptions {
  readonly min: number;
  readonly max: number;
  /** About how many there is room for. */
  readonly most: number;
  readonly zone: string;
  /** Whether a time at one of the ends counts too. */
  readonly withEnds?: boolean;
}
/** Round times, and how far they are from each other. */
export interface Ticks {
  readonly times: readonly number[];
  readonly step: number;
}

/** Round times between two others, in the time zone. */
export const ticksOf = ({ min, max, most, zone, withEnds }: TickOptions): Ticks => {
  const step = roundStep((max - min) / Math.max(1, most));
  const times: number[] = [];
  if (!(max > min)) return { times, step };
  const [from, to] = withEnds ? [min - 1, max + 1] : [min, max];
  for (const clock of roundClocks(clockAt(from, zone), step)) {
    const time = timeAtClock(clock, zone);
    // Also stops when it is no time.
    if (!(time < to)) break;
    if (time > (times.at(-1) ?? from)) times.push(time);
  }
  return { times, step };
};
