/** Finds the time zone that all times of a component are in. */

/** A time zone, and whether it is the one that was asked for. */
export interface TimeZone {
  readonly zone: string;
  readonly isKnown: boolean;
}

/** Browsers know `+03:00`, but not `UTC+3`. */
const offsetOf = (wanted: string): string => {
  const [, sign, hours, minutes = "00"] =
    /^(?:UTC|GMT)([+-])(\d{1,2})(?::?(\d{2}))?$/i.exec(wanted) ?? [];
  return sign && hours ? `${sign}${hours.padStart(2, "0")}:${minutes}` : wanted;
};

/** The one that is asked for, or that of the reader without one. UTC when it does not exist. */
export const timeZoneOf = (wanted: string): TimeZone => {
  if (!wanted) return { zone: new Intl.DateTimeFormat().resolvedOptions().timeZone, isKnown: true };
  const zone = offsetOf(wanted.trim());
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone }).format(0);
    return { zone, isKnown: true };
  } catch {
    return { zone: "UTC", isKnown: false };
  }
};
