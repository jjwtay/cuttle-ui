/**
 * Days without a time, as `2026-12-31`. Those can be compared as text, and have no time zone that
 * could move them to another day. Has no DOM, so that it can be tested by itself.
 */

const DAY_MS = 86_400_000;
const pad = (value: number, length = 2): string => String(value).padStart(length, "0");

const toUtc = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
const fromUtc = (time: number): string => new Date(time).toISOString().slice(0, 10);

/** The day with these numbers, or `undefined` when there is none, such as 30 February. */
export const dayOf = (year: number, month: number, day: number): string | undefined => {
  const iso = `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
  return isDay(iso) ? iso : undefined;
};
/** Whether a text is a day that exists. */
export const isDay = (text: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const time = toUtc(text);
  return !Number.isNaN(time) && fromUtc(time) === text;
};
/** The year, the month from 1 to 12, and the day. */
export const partsOf = (iso: string): readonly [number, number, number] => {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number);
  return [year, month, day];
};
/** Today, where the reader is. */
export const today = (now = new Date()): string =>
  `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export const addDays = (iso: string, days: number): string => fromUtc(toUtc(iso) + days * DAY_MS);
/** How many days a period has, with its first and its last one. */
export const lengthOf = (first: string, last: string): number =>
  Math.round((toUtc(last) - toUtc(first)) / DAY_MS) + 1;
const daysIn = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();
/** The same day in another month, or the last one there: 31 January goes to 28 February. */
export const addMonths = (iso: string, months: number): string => {
  const [year, month, day] = partsOf(iso);
  const index = year * 12 + month - 1 + months;
  const [toYear, toMonth] = [Math.floor(index / 12), (((index % 12) + 12) % 12) + 1];
  return dayOf(toYear, toMonth, Math.min(day, daysIn(toYear, toMonth))) ?? iso;
};
/** The day of the week: 1 is Monday and 7 is Sunday. */
export const weekdayOf = (iso: string): number => new Date(toUtc(iso)).getUTCDay() || 7;
/** The nearest day that is allowed. */
export const clampDay = (iso: string, min: string, max: string): string =>
  min && iso < min ? min : max && iso > max ? max : iso;

/** The weeks of the month that a day is in. A week has 7 places, some without a day. */
export const weeksOf = (
  iso: string,
  firstDay: number,
): readonly (readonly (string | undefined)[])[] => {
  const [year, month] = partsOf(iso);
  const first = `${iso.slice(0, 7)}-01`;
  const before = (weekdayOf(first) - firstDay + 7) % 7;
  const count = daysIn(year, month);
  return Array.from({ length: Math.ceil((before + count) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (__, place) => {
      const day = week * 7 + place - before + 1;
      return day >= 1 && day <= count ? dayOf(year, month, day) : undefined;
    }),
  );
};

/** Regions that begin the week on Sunday, for a browser that does not know it. */
const SUNDAY = /-(US|CA|MX|BR|JP|KR|TW|IN|IL|ZA|PH|TH|HK|SG|CO|PE|VE|AU)\b/;
interface WeekInfo {
  readonly firstDay: number;
}
/** The day that a week begins with, where the reader is. */
export const firstDayOf = (locale: string): number => {
  try {
    const info = new Intl.Locale(locale).maximize() as Intl.Locale & {
      readonly getWeekInfo?: () => WeekInfo;
      readonly weekInfo?: WeekInfo;
    };
    const known = info.getWeekInfo?.() ?? info.weekInfo;
    return known?.firstDay ?? (SUNDAY.test(info.toString()) ? 7 : 1);
  } catch {
    return 1;
  }
};

/** Formats days in the calendar and with the digits that our numbers have. */
export const dayFormat = (
  locale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    numberingSystem: "latn",
    timeZone: "UTC",
    ...options,
  });
/** Writes a day. */
export const formatDay = (iso: string, format: Intl.DateTimeFormat): string =>
  format.format(new Date(toUtc(iso)));

type Unit = "year" | "month" | "day";
const NUMBERS: Intl.DateTimeFormatOptions = { year: "numeric", month: "2-digit", day: "2-digit" };
const numberParts = (locale: string): readonly Intl.DateTimeFormatPart[] =>
  dayFormat(locale, NUMBERS).formatToParts(new Date(0));

/** A day in numbers, as people write it in a language: `31/12/2026` or `12/31/2026`. */
export const writeDay = (iso: string, locale: string): string =>
  formatDay(iso, dayFormat(locale, NUMBERS));
/** How to write one, such as `DD/MM/YYYY`. */
export const dayPattern = (locale: string): string => {
  const letters: Readonly<Record<string, string>> = { year: "YYYY", month: "MM", day: "DD" };
  return numberParts(locale)
    .map(({ type, value }) => letters[type] ?? value)
    .join("");
};
/** Reads what a person wrote: in the order of the language, or as `2026-12-31`. */
export const readDay = (text: string, locale: string, now = today()): string | undefined => {
  const trimmed = text.trim();
  if (isDay(trimmed)) return trimmed;
  const numbers = trimmed.match(/\d+/g) ?? [];
  const order = numberParts(locale)
    .map(({ type }) => type)
    .filter((type): type is Unit => type === "year" || type === "month" || type === "day");
  const [thisYear] = partsOf(now);
  // Without a year it is this one.
  const units = numbers.length === 2 ? order.filter((unit) => unit !== "year") : order;
  if (numbers.length !== units.length) return undefined;
  const found: Record<Unit, number> = { year: thisYear, month: 0, day: 0 };
  for (const [index, unit] of units.entries()) {
    const number = numbers[index] ?? "";
    if (unit === "year" && number.length === 3) return undefined;
    found[unit] = Number(number);
    if (unit !== "year" || number.length > 2) continue;
    // Two digits: at most 20 years ahead, so that a year of birth is in the past.
    const century = Math.floor(thisYear / 100) * 100;
    const year = century + Number(number);
    found.year = year > thisYear + 20 ? year - 100 : year;
  }
  return dayOf(found.year, found.month, found.day);
};
