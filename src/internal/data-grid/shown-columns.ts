/** The columns with what is needed to draw them: their texts, their widgets and their widths. */
import { columnsOf } from "./columns.js";
import type { Column, ColumnSources } from "./columns.js";
import { formatOf, ZONED } from "./formatters.js";
import type { FormatColumn, Formatters } from "./formatters.js";
import { timeZoneOf } from "./time-zone.js";
import { valueAt } from "./values.js";
import type { WidgetHost, Widgets } from "./widgets.js";

/** A column without a width is at least this wide. */
const NARROWEST = 120;
/** The width of the column with the checkboxes. */
const CHOOSE = 48;
const MONTH = 31 * 86_400_000;

/** A column with what is needed to draw it. */
export interface ShownColumn extends Column, FormatColumn {
  /** The tag of the widget in its cells. */
  readonly cellTag: string | undefined;
  readonly headerTag: string | undefined;
  readonly isNumeric: boolean;
  readonly sort: string | false | undefined;
}

/** What the grid knows. */
export interface ShownColumnSources extends ColumnSources {
  readonly timeZone: string;
  readonly language: string;
  readonly yes: string;
  readonly no: string;
  readonly formatters: Formatters;
  readonly cellWidgets: Widgets;
  readonly headerWidgets: Widgets;
  readonly widgets: WidgetHost;
}

/** Times that are all in January 1970 are probably in another unit. */
const checkTimes = (
  { key, type, unit }: Column,
  { rows, warn }: Pick<ColumnSources, "rows" | "warn">,
): void => {
  if (type !== "timestamp" || unit === "seconds") return;
  const times = rows.map((row) => valueAt(row, key)).filter((one) => one);
  if (times.length > 0 && times.every((one) => typeof one === "number" && one > 0 && one < MONTH))
    warn(`All times of "${key}" are in January 1970. Is its unit "seconds"?`);
};

/** All columns, also those that are hidden. */
export const shownColumnsOf = (sources: ShownColumnSources): readonly ShownColumn[] => {
  const { timeZone, language, yes, no, formatters, widgets, warn } = sources;
  const { zone, isKnown } = timeZoneOf(timeZone);
  if (!isKnown) warn(`There is no time zone "${timeZone}", so times are in UTC.`);
  const zoneName = /^[+-]/.test(zone) ? `UTC${zone}` : zone;
  return columnsOf(sources).map((column) => {
    checkTimes(column, sources);
    const { title, type, settings } = column;
    const format = formatOf(column);
    const isZoned =
      timeZone !== "" &&
      type === "timestamp" &&
      ZONED.includes(format) &&
      !Object.hasOwn(formatters, format);
    return {
      ...column,
      title: isZoned ? `${title} (${zoneName})` : title,
      language,
      timeZone: zone,
      yes,
      no,
      cellTag: widgets.tagOf(sources.cellWidgets, settings.cell, "cellWidgets"),
      headerTag: widgets.tagOf(sources.headerWidgets, settings.header, "headerWidgets"),
      isNumeric: type === "number" || type === "integer",
      sort: settings.sort,
    };
  });
};

/** The widths for CSS, with those that the reader has chosen, and what they need together. The first one can be for the checkboxes. */
export const widthsOf = (
  columns: readonly ShownColumn[],
  hasChoice: boolean,
  chosen: Readonly<Record<string, number>>,
): { columns: string; atLeast: string } => {
  const widths = columns.map(({ key, settings }) =>
    Object.hasOwn(chosen, key) ? chosen[key] : settings.width,
  );
  const sizes = widths.map((width) => (width ? `${width}px` : `minmax(${NARROWEST}px, 1fr)`));
  const start = hasChoice ? CHOOSE : 0;
  const sum = widths.reduce<number>((all, one) => all + (one ?? NARROWEST), start);
  return {
    columns: [...(hasChoice ? [`${CHOOSE}px`] : []), ...sizes].join(" "),
    atLeast: `${sum}px`,
  };
};
