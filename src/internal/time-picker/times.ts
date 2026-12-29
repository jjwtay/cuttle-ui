/** Times of a day, as `14:30`. Has no DOM, so that it can be tested by itself. */

const pad = (value: number): string => String(value).padStart(2, "0");

/** The time with these numbers. */
export const timeOf = (hour: number, minute: number): string => `${pad(hour)}:${pad(minute)}`;
/** Whether a text is a time. */
export const isTime = (text: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
/** The hour and the minute. */
export const hourAndMinute = (time: string): readonly [number, number] => {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  return [hour, minute];
};

const formatOf = (locale: string): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    numberingSystem: "latn",
    timeZone: "UTC",
  });
const dateOf = (time: string): Date => {
  const [hour, minute] = hourAndMinute(time);
  return new Date(Date.UTC(2024, 0, 1, hour, minute));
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
  formatOf(locale).format(dateOf(time)).replaceAll(/\s/g, " ");
/** How to write one. */
export const timePattern = (locale: string): string => (halvesOf(locale) ? "HH:MM AM" : "HH:MM");

/** Reads what a person wrote, such as `14:30`, `1430`, `2.30 pm` or `9`. */
export const readTime = (text: string, locale: string): string | undefined => {
  const lower = text.trim().toLowerCase();
  const [, first = "", second = "", rest = ""] =
    /^\D*?(\d{1,2})\D?(\d{2})?(?!\d)(.*)$/.exec(lower) ?? [];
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
  return hour < 24 && minute < 60 ? timeOf(hour, minute) : undefined;
};
