/** Times of a day, as `14:30` or `14:30:15`. Has no DOM, so that it can be tested by itself. */

const pad = (value: number): string => String(value).padStart(2, "0");

/** The time with these numbers. It has seconds when they are given. */
export const timeOf = (hour: number, minute: number, second?: number): string =>
  [hour, minute, ...(second === undefined ? [] : [second])].map(pad).join(":");
/** Whether a text is a time. */
export const isTime = (text: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
/** The hour, the minute and the second, which is 0 without one. */
export const numbersOf = (time: string): readonly [number, number, number] => {
  const [hour = 0, minute = 0, second = 0] = time.split(":").map(Number);
  return [hour, minute, second];
};

const formatOf = (locale: string, seconds = false): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    ...(seconds ? { second: "2-digit" } : {}),
    numberingSystem: "latn",
    timeZone: "UTC",
  });
const dateOf = (time: string): Date => {
  const [hour, minute, second] = numbersOf(time);
  return new Date(Date.UTC(2024, 0, 1, hour, minute, second));
};

/** What a language calls the two halves of the day, or `undefined` when it counts to 24. */
export const halvesOf = (locale: string): readonly [string, string] | undefined => {
  const format = formatOf(locale);
  if (!format.resolvedOptions().hour12) return undefined;
  const name = (time: string): string =>
    format.formatToParts(dateOf(time)).find(({ type }) => type === "dayPeriod")?.value ?? "";
  return [name("09:00") || "AM", name("21:00") || "PM"];
};
/** A time as people write it in a language: `14:30` or `02:30 PM`. */
export const writeTime = (time: string, locale: string): string =>
  // Some browsers put a narrow space in it, which nobody types.
  formatOf(locale, time.length > "14:30".length)
    .format(dateOf(time))
    .replaceAll(/\s/g, " ");
/** How to write one. */
export const timePattern = (locale: string, seconds = false): string =>
  `HH:MM${seconds ? ":SS" : ""}${halvesOf(locale) ? " AM" : ""}`;

const WITHOUT_SECONDS = /^\D*?(\d{1,2})\D?(\d{2})?()(?!\d)(.*)$/;
const WITH_SECONDS = /^\D*?(\d{1,2})\D?(\d{2})?\D?(\d{2})?(?!\d)(.*)$/;
/**
 * Reads what a person wrote, such as `14:30`, `1430`, `2.30 pm` or `9`. With `seconds` it can have
 * them, and the time always does.
 */
export const readTime = (text: string, locale: string, seconds = false): string | undefined => {
  const lower = text.trim().toLowerCase();
  const [, first = "", second = "", third = "", rest = ""] =
    (seconds ? WITH_SECONDS : WITHOUT_SECONDS).exec(lower) ?? [];
  if (first === "") return undefined;
  let hour = Number(first);
  const minute = Number(second || 0);
  const [am = "am", pm = "pm"] = (halvesOf(locale) ?? []).map((name) => name.toLowerCase());
  const letters = lower.replaceAll(/[\d:.\s]/g, "");
  const isPm = letters !== "" && (letters.startsWith("p") || lower.includes(pm));
  const isAm = letters !== "" && !isPm && (letters.startsWith("a") || lower.includes(am));
  // Something else after the time.
  if (rest.trim() !== "" && !isPm && !isAm) return undefined;
  if (isPm || isAm) {
    if (hour < 1 || hour > 12) return undefined;
    hour = (hour % 12) + (isPm ? 12 : 0);
  }
  if (hour > 23 || minute > 59 || Number(third) > 59) return undefined;
  return timeOf(hour, minute, seconds ? Number(third) : undefined);
};
