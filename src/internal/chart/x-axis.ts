/** What the rows are about: groups beside each other, numbers or times. */
import { tickText, timeText } from "../player/words.js";
import { DAY, ticksOf } from "../player/ticks.js";
import { clockAt } from "../time/days.js";
import { writerOf } from "./numbers.js";
import type { ChartFormat } from "./numbers.js";
import { scaleOf, valueAxis } from "./scale.js";
import type { Scale } from "./scale.js";
import { numberIn } from "./series.js";

/** `group` puts the rows at equal distances. The others put them where their number or time is. */
export type ChartXType = "group" | "number" | "time";

/** How to write what the rows are about: options for numbers or for times, or a function. */
export type ChartXFormat = ChartFormat | Intl.DateTimeFormatOptions | ((value: never) => string);

/** What the app says about it. */
export interface XSettings {
  readonly rows: readonly object[];
  readonly key: string;
  readonly type: ChartXType | undefined;
  readonly format: ChartXFormat | undefined;
  readonly language: string;
  readonly timeZone: string;
  /** With bars the rows are always at equal distances. */
  readonly hasBars: boolean;
}

/** The rows, and what they are called. */
export interface XRows {
  readonly rows: readonly object[];
  readonly type: ChartXType;
  readonly isBand: boolean;
  /** All of what a row is called. */
  readonly textOf: (row: number) => string;
  /** The same at the axis, where there is less room. */
  readonly labelOf: (row: number) => string;
  /** The number or the time of a row, or `NaN`. */
  readonly valueOf: (row: number) => number;
}

const EMPTY = {};

/** The rows in the order of their numbers or times. Those without one cannot be drawn. */
const sorted = (rows: readonly object[], key: string): readonly object[] => {
  const known = rows.filter((row) => !Number.isNaN(numberIn(row, key)));
  const isSorted = known.every(
    (row, at) => at === 0 || numberIn(known[at - 1] ?? EMPTY, key) <= numberIn(row, key),
  );
  return isSorted ? known : known.toSorted((a, b) => numberIn(a, key) - numberIn(b, key));
};

/** Writes what a row is about, in full. */
const writeWith = (
  { format, language, timeZone, rows, key }: XSettings,
  type: ChartXType,
): ((value: unknown) => string) => {
  if (typeof format === "function") return (value) => format(value as never);
  if (type === "time") {
    if (format) {
      const options = { timeZone, ...(format as Intl.DateTimeFormatOptions) };
      const times = new Intl.DateTimeFormat(language, options);
      return (value) => times.format(value as number);
    }
    // Days have no time of day to show.
    const isDays = rows
      .slice(0, 20)
      .every((row) => clockAt(numberIn(row, key), timeZone) % DAY === 0);
    const days = new Intl.DateTimeFormat(language, { timeZone, dateStyle: "medium" });
    return (value) =>
      isDays
        ? days.format(value as number)
        : timeText(value as number, { language, zone: timeZone, seconds: false });
  }
  const numbers = writerOf(format as ChartFormat | undefined, language);
  // The names of groups stay as they are: a year is not a number with a comma in it.
  return (value) =>
    typeof value === "number" && (type === "number" || format)
      ? numbers(value)
      : String(value ?? "");
};

/** Finds out what the rows are about, and puts them in order. */
export const xRowsOf = (settings: XSettings): XRows => {
  const { key, hasBars, language, timeZone } = settings;
  const isNumeric =
    settings.rows.length > 0 && !Number.isNaN(numberIn(settings.rows[0] ?? {}, key));
  const type = settings.type ?? (isNumeric && !hasBars ? "number" : "group");
  const isBand = hasBars || type === "group";
  const rows = isBand ? settings.rows : sorted(settings.rows, key);
  const write = writeWith(settings, type);
  const valueOf = (row: number): number => numberIn(rows[row] ?? EMPTY, key);
  const textOf = (row: number): string => write(Reflect.get(rows[row] ?? EMPTY, key));
  const step = Math.abs(valueOf(1) - valueOf(0)) || DAY;
  const labelOf = (row: number): string =>
    type === "time" && !settings.format
      ? tickText(valueOf(row), { language, zone: timeZone, step })
      : textOf(row);
  return { rows, type, isBand, textOf, labelOf, valueOf };
};

/** A text at an axis, and where. */
export interface AxisText {
  readonly at: number;
  readonly text: string;
}

/** Where the rows are along the axis. */
export interface XPlaces {
  readonly places: Float64Array;
  /** How much room a group has. The others have none. */
  readonly step: number;
  readonly texts: readonly AxisText[];
  /** Where a number or a time is, also between two rows. */
  readonly placeOf: Scale;
}

/** How to place them. */
export interface XRoom {
  /** In pixels, from the first row to the last one. It can go from right to left. */
  readonly range: readonly [number, number];
  /** How long a text is along the axis, with the room around it. */
  readonly measure: (text: string) => number;
  readonly settings: XSettings;
}

const placeBand = (
  { rows, labelOf, valueOf }: XRows,
  { range: [from, to], measure }: XRoom,
): XPlaces => {
  const step = (to - from) / Math.max(1, rows.length);
  const places = Float64Array.from(rows, (_, row) => from + (row + 0.5) * step);
  // Some go away when there is no room for all, at equal distances. A sample says how long they are.
  const every = Math.max(1, Math.ceil(rows.length / 1000));
  const widest = rows.reduce(
    (most, _, row) => (row % every ? most : Math.max(most, measure(labelOf(row)))),
    0,
  );
  const shown = Math.max(1, Math.ceil(widest / Math.abs(step || 1)));
  const texts = rows.flatMap((_, row) =>
    row % shown ? [] : [{ at: places[row] ?? 0, text: labelOf(row) }],
  );
  const placeOf = (value: number): number => {
    const row = rows.findLastIndex((_, at) => valueOf(at) <= value);
    if (row < 0) return from;
    const [start, end] = [valueOf(row), valueOf(row + 1)];
    const part = end > start ? (value - start) / (end - start) : 0;
    return from + (row + part) * step;
  };
  return { places, step: Math.abs(step), texts, placeOf };
};

const placeScaled = (
  { rows, type, valueOf }: XRows,
  { range, measure, settings }: XRoom,
): XPlaces => {
  const { language, timeZone, format } = settings;
  const values = Float64Array.from(rows, (_, row) => valueOf(row));
  const most = Math.abs(range[1] - range[0]) / 90;
  let placeOf: Scale;
  let texts: readonly AxisText[];
  if (type === "time") {
    const [min = 0, max = 0] = [values[0], values.at(-1)];
    placeOf = scaleOf([min, max], range);
    const { times, step } = ticksOf({ min, max, most, zone: timeZone, withEnds: true });
    const write = format
      ? writeWith(settings, type)
      : (time: unknown): string => tickText(time as number, { language, zone: timeZone, step });
    texts = times.map((time) => ({ at: placeOf(time), text: write(time) }));
  } else {
    const axis = valueAxis(values, { fromZero: false, count: most });
    placeOf = scaleOf(axis.range, range);
    const write = writeWith(settings, type);
    texts = axis.ticks.map((value) => ({ at: placeOf(value), text: write(value) }));
  }
  const places = Float64Array.from(values, (value) => placeOf(value));
  // One that would touch its neighbor goes away. The last one stays.
  let next = Number.POSITIVE_INFINITY;
  const apart = texts.toReversed().filter(({ at, text }) => {
    const isApart = Math.abs(next - at) >= measure(text);
    if (isApart) next = at;
    return isApart;
  });
  return { places, step: 0, texts: apart.toReversed(), placeOf };
};

/** Puts the rows and their texts along the axis. */
export const placeRows = (rows: XRows, room: XRoom): XPlaces =>
  rows.isBand ? placeBand(rows, room) : placeScaled(rows, room);
