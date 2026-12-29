/** Makes a text of a value, with our formats or with those of the app. */
import type { ColumnOption } from "./settings.js";
import { isEmpty } from "./values.js";

/** What a formatter knows about the column that it writes for. */
export interface FormatColumn {
  readonly key: string;
  readonly title: string;
  readonly type: string;
  /** The name of the formatter, when the app has set one. */
  readonly format: string | undefined;
  /** What a timestamp counts. */
  readonly unit: "milliseconds" | "seconds";
  readonly derived: boolean;
  /** The values that it can have, when the JSON Schema has them. */
  readonly options: readonly ColumnOption[] | undefined;
  /** The language of the grid, such as `en`. */
  readonly language: string;
  /** The time zone of the grid, such as `Europe/Oslo` or `+03:00`. */
  readonly timeZone: string;
  /** The text for `true`. */
  readonly yes: string;
  /** The text for `false`. */
  readonly no: string;
}

/**
 * Makes the text of a cell. Written as a method, so that an app can give the value and the row the
 * types that it knows.
 */
export type Formatter = {
  format(value: unknown, row: object, column: FormatColumn): string;
}["format"];

/** Formatters by name. One with a name of ours takes its place. */
export type Formatters = Readonly<Record<string, Formatter>>;

const DAY: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" };
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
const TIMES: Readonly<Record<string, Intl.DateTimeFormatOptions>> = {
  datetime: { ...DAY, ...TIME },
  "datetime-seconds": { ...DAY, ...TIME, second: "2-digit" },
  date: DAY,
  "date-short": { dateStyle: "short" },
  time: TIME,
  utc: { ...DAY, ...TIME, timeZone: "UTC", timeZoneName: "short" },
};
/** The formats of ours that are in the time zone of the grid. */
export const ZONED: readonly string[] = [
  "datetime",
  "datetime-seconds",
  "date",
  "date-short",
  "time",
];

const made = new Map<string, { format: (value: number) => string }>();
/** Making a format takes much longer than using it. */
const once = (
  key: string,
  make: () => { format: (value: number) => string },
): { format: (value: number) => string } => {
  let format = made.get(key);
  if (!format) made.set(key, (format = make()));
  return format;
};

/** Milliseconds of a timestamp, or nothing when it is no time. */
const millisecondsOf = (value: unknown, { unit }: FormatColumn): number | undefined => {
  const time = typeof value === "number" ? value * (unit === "seconds" ? 1000 : 1) : Number.NaN;
  // The last moment that a browser can write.
  return Math.abs(time) <= 8.64e15 ? time : undefined;
};

const UNITS: readonly (readonly [Intl.RelativeTimeFormatUnit, number])[] = [
  ["year", 365.25 * 86_400_000],
  ["month", 30.44 * 86_400_000],
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];
const relative = (away: number, language: string): string => {
  const format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  for (const [unit, size] of UNITS)
    if (Math.abs(Math.round(away / size)) >= 1) return format.format(Math.round(away / size), unit);
  return format.format(0, "second");
};

/** What our formatters also need: the time that it is. */
type OwnFormatter = (value: unknown, column: FormatColumn, now: number) => string;

const time =
  (name: string): OwnFormatter =>
  (value, column) => {
    const milliseconds = millisecondsOf(value, column);
    if (milliseconds === undefined) return String(value);
    const { language, timeZone } = column;
    return once(
      `${name} ${language} ${timeZone}`,
      () => new Intl.DateTimeFormat(language, { timeZone, ...TIMES[name] }),
    )
      .format(milliseconds)
      // Some have a narrow space that a reader cannot type.
      .replaceAll(/\s/g, " ");
  };
const amount =
  (name: string, options: Intl.NumberFormatOptions): OwnFormatter =>
  (value, { language }) =>
    typeof value === "number"
      ? once(`${name} ${language}`, () => new Intl.NumberFormat(language, options)).format(value)
      : String(value);
const text: OwnFormatter = (value) => (typeof value === "string" ? value : String(value));

const OURS: ReadonlyMap<string, OwnFormatter> = new Map([
  ["text", text],
  ["number", amount("number", {})],
  ["percent", amount("percent", { style: "percent", maximumFractionDigits: 1 })],
  ...Object.keys(TIMES).map((name) => [name, time(name)] as const),
  [
    "relative",
    (value, column, now) => {
      const milliseconds = millisecondsOf(value, column);
      return milliseconds === undefined
        ? String(value)
        : relative(milliseconds - now, column.language);
    },
  ],
]);

/** The name of the formatter of a column. */
export const formatOf = ({ format, type }: Pick<FormatColumn, "format" | "type">): string => {
  if (format) return format;
  if (type === "timestamp") return "datetime";
  return type === "number" || type === "integer" ? "number" : "text";
};

/** What is needed to write one cell. */
export interface Cell {
  readonly value: unknown;
  readonly row: object;
  readonly column: FormatColumn;
  /** Those of the app. */
  readonly formatters: Formatters;
  readonly now: number;
  readonly warn: (text: string) => void;
}

/** A value without a format of its own, such as a part of a list. */
const plain = (value: unknown, column: FormatColumn): string => {
  if (isEmpty(value)) return "";
  if (typeof value === "boolean") return value ? column.yes : column.no;
  if (Array.isArray(value)) return value.map((one: unknown) => plain(one, column)).join(", ");
  const option = column.options?.find((one) => one.value === value);
  return option?.title ?? text(value, column, 0);
};

/** The text of a cell. */
export const textOf = ({ value, row, column, formatters, now, warn }: Cell): string => {
  if (isEmpty(value) && !column.derived) return "";
  const name = formatOf(column);
  const own = Object.hasOwn(formatters, name) ? formatters[name] : undefined;
  if (own) {
    try {
      return String(own(value, row, column));
    } catch (error) {
      warn(`The formatter "${name}" failed: ${String(error)}`);
      return plain(value, column);
    }
  }
  const ours = OURS.get(name);
  if (!ours) warn(`There is no formatter "${name}", which "${column.key}" asks for.`);
  if (!ours || name === "text" || isEmpty(value)) return plain(value, column);
  return ours(value, column, now);
};
