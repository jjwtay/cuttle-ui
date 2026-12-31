/** The values of a chart, and how they are written. */

/** Numbers, with `null` for a gap. Or a text with a space between them, as in an attribute. */
export type ChartValues = string | readonly (number | null)[];

/** How a number is written: the options of `Intl.NumberFormat`, or a function. */
export type ChartFormat = Intl.NumberFormatOptions | ((value: number) => string);

/** The numbers in values of unknown origin, with `undefined` for a gap. */
export const valuesFrom = (values: unknown): readonly (number | undefined)[] => {
  const list: readonly unknown[] =
    typeof values === "string"
      ? (values.match(/[^\s,]+/g) ?? []).map(Number)
      : Array.isArray(values)
        ? values
        : [];
  return list.map((one) => (typeof one === "number" && Number.isFinite(one) ? one : undefined));
};

/** Writes numbers in a language, and as the app wants. */
export const writerOf = (
  format: ChartFormat | undefined,
  language: string,
): ((value: number) => string) => {
  if (typeof format === "function") return format;
  const numbers = new Intl.NumberFormat(language, format);
  return (value) => numbers.format(value);
};

/** The lowest and the highest number. Without any, both are `NaN`. There can be a million of them. */
export const rangeOf = (values: Iterable<number>): readonly [low: number, high: number] => {
  let [low, high] = [Number.NaN, Number.NaN];
  for (const value of values) {
    if (!(value >= low)) low = Number.isNaN(value) ? low : value;
    if (!(value <= high)) high = Number.isNaN(value) ? high : value;
  }
  return [low, high];
};
