/** The columns with what is needed to draw them: their texts, their widgets and their widths. */
import { columnsOf } from "./columns.js";
import type { Column, ColumnSources } from "./columns.js";
import { conditionsOf } from "./filter-info.js";
import type { FilterTypes } from "./filter-types.js";
import { formatOf, ZONED } from "./formatters.js";
import type { FormatColumn, Formatters } from "./formatters.js";
import { pinnedSide } from "./pins.js";
import type { GridState } from "./state.js";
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
  /** The edge where it stays in view. */
  readonly side: "start" | "end" | undefined;
  readonly sort: string | false | undefined;
  /** The name of its conditions, or nothing when it has none. */
  readonly filterType: string | undefined;
  /** The tag of the menu of its filter. Default: ours. */
  readonly menuTag: string | undefined;
}

/** What the grid knows. */
export interface ShownColumnSources extends ColumnSources {
  /** What the reader has pinned. */
  readonly pinned: GridState["pinned"];
  readonly timeZone: string;
  readonly language: string;
  readonly yes: string;
  readonly no: string;
  readonly formatters: Formatters;
  readonly cellWidgets: Widgets;
  readonly headerWidgets: Widgets;
  /** Tags for the columns that name none. */
  readonly defaultCell: string;
  readonly defaultHeader: string;
  readonly filterTypes: FilterTypes;
  readonly filterMenus: Widgets;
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

/** The conditions of a column. What is derived, and an object, only have those that the app names. */
const filterTypeOf = (
  { key, type, derived, settings: { filter } }: Column,
  { filterTypes, warn }: Pick<ShownColumnSources, "filterTypes" | "warn">,
): string | undefined => {
  if (filter === false) return undefined;
  if (filter && conditionsOf(filter, filterTypes)) return filter;
  if (filter) warn(`There is no "${filter}" in filterTypes for "${key}".`);
  if (derived || type === "object") return undefined;
  return conditionsOf(type, filterTypes) ? type : "string";
};

/** The menu of the app for a column, for its conditions, or for its type. */
const menuNameOf = (
  { type, settings: { filter, filterMenu } }: Column,
  filterType: string | undefined,
  menus: Widgets,
): string | undefined => {
  if (filter === false) return undefined;
  if (filterMenu || !filterType) return filterMenu;
  return [filterType, type].find((name) => Object.hasOwn(menus, name));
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
    const filterType = filterTypeOf(column, sources);
    const menu = menuNameOf(column, filterType, sources.filterMenus);
    return {
      ...column,
      filterType,
      menuTag: widgets.tagOf(sources.filterMenus, menu, "filterMenus"),
      title: isZoned ? `${title} (${zoneName})` : title,
      language,
      timeZone: zone,
      yes,
      no,
      cellTag: settings.cell
        ? widgets.tagOf(sources.cellWidgets, settings.cell, "cellWidgets")
        : widgets.ready(sources.defaultCell),
      headerTag: settings.header
        ? widgets.tagOf(sources.headerWidgets, settings.header, "headerWidgets")
        : widgets.ready(sources.defaultHeader),
      isNumeric: type === "number" || type === "integer",
      side: pinnedSide(column, sources.pinned),
      sort: settings.sort,
    };
  });
};

/** The part that the cells and the header of a column have, such as `column-home-city`. */
export const partOf = (key: string): string => `column-${key.replaceAll(/[^\w-]+/gu, "-")}`;

/** The widths for CSS, with those that the reader has chosen, and what they need together. The first one can be for the checkboxes. */
export const widthsOf = (
  columns: readonly ShownColumn[],
  hasChoice: boolean,
  chosen: Readonly<Record<string, number>>,
): { columns: string; atLeast: string; sum: number; hasRest: boolean } => {
  const widths = columns.map(({ key, settings }) =>
    Object.hasOwn(chosen, key) ? chosen[key] : settings.width,
  );
  const sizes = widths.map((width) => (width ? `${width}px` : `minmax(${NARROWEST}px, 1fr)`));
  // Without a column that grows, the room beside the last one is a place of its own.
  if (widths.every(Boolean)) sizes.push("minmax(0, 1fr)");
  const start = hasChoice ? CHOOSE : 0;
  const sum = widths.reduce<number>((all, one) => all + (one ?? NARROWEST), start);
  return {
    columns: [...(hasChoice ? [`${CHOOSE}px`] : []), ...sizes].join(" "),
    atLeast: `${sum}px`,
    sum,
    hasRest: widths.every(Boolean),
  };
};
