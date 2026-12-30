/** Moments, such as `2026-12-30T14:30`, in a time zone. A field for a day and a time has those. */
import { clockAt } from "./days.js";

const DAY = 86_400_000;

/**
 * The time at which a clock in the zone shows this, both as if they were UTC. When the clocks change
 * there can be two, and then it is the first. When there is none, it is as much later as the clocks
 * went forward.
 */
export const timeAtClock = (clock: number, zone: string): number => {
  const [before, after] = [-DAY, DAY]
    .map((near) => clock + near)
    .map((time) => clock - (clockAt(time, zone) - time)) as [number, number];
  return clockAt(before, zone) !== clock && clockAt(after, zone) === clock ? after : before;
};

/** What a field shows for a time. */
export const momentIn = (time: number, zone: string, seconds: boolean): string => {
  const clock = clockAt(time, zone);
  if (Number.isNaN(clock)) return "";
  const text = "2026-12-30T14:30:15";
  return new Date(clock).toISOString().slice(0, seconds ? text.length : -":15.000Z".length);
};

/** The time of what a field has, or `NaN` when it is empty. */
export const timeOfMomentIn = (moment: string, zone: string): number =>
  timeAtClock(Date.parse(`${moment}Z`), zone);
