/** Counts with days, such as `2026-01-08`, in a time zone. */

const HOUR = 3_600_000;
const formats = new Map<string, Intl.DateTimeFormat>();
const formatOf = (zone: string): Intl.DateTimeFormat => {
  const known = formats.get(zone);
  if (known) return known;
  const made = new Intl.DateTimeFormat("en-u-ca-gregory-nu-latn", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  formats.set(zone, made);
  return made;
};

/** What a clock in the time zone shows, as if it were UTC. */
export const clockAt = (time: number, zone: string): number => {
  if (Number.isNaN(time)) return time;
  const parts = Object.fromEntries(
    formatOf(zone)
      .formatToParts(time)
      .map(({ type, value }) => [type, value]),
  );
  const { year = "", month, day, hour, minute, second } = parts;
  return Date.parse(`${year.padStart(4, "0")}-${month}-${day}T${hour}:${minute}:${second}Z`);
};

/** The day that a time is on. */
export const dayOf = (time: number, zone: string): string =>
  new Date(clockAt(time, zone)).toISOString().slice(0, 10);

/** The day after it, or another number of days later. */
export const nextDay = (day: string, count = 1): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + count * 24 * HOUR).toISOString().slice(0, 10);

/**
 * The first moment of a day. The clocks can change at midnight, so it tries the difference to UTC
 * from before and from after it.
 */
export const startOfDay = (day: string, zone: string): number => {
  const midnight = Date.parse(`${day}T00:00:00Z`);
  const [first = midnight, last = midnight] = [-24 * HOUR, 24 * HOUR]
    .map((near) => midnight + near)
    .map((time) => midnight - (clockAt(time, zone) - time))
    .toSorted((a, b) => a - b);
  return dayOf(first, zone) === day ? first : last;
};
