/** The column with the checkboxes: where it is, and what the app has set for it. */
import { CHOOSE_KEY } from "./settings.js";
import type { PropertySchema } from "./settings.js";
import type { ShownColumn } from "./shown-columns.js";

const WIDTH = 48;

/** What the grid knows about it. */
export interface ChooseSources {
  readonly settings: PropertySchema;
  readonly columnOrder: readonly string[];
  /** The components of the app instead of the checkboxes. */
  readonly cellTag: string | undefined;
  readonly headerTag: string | undefined;
  readonly language: string;
  readonly timeZone: string;
}

/** Whether it is the column with the checkboxes, and not one of the data. */
export const isChoose = (column: ShownColumn | undefined): boolean => column?.key === CHOOSE_KEY;

/** Where it stays. At the start it goes along with the first column. */
const sideOf = (
  columns: readonly ShownColumn[],
  { settings, columnOrder }: ChooseSources,
): "start" | "end" | undefined => {
  if (settings.pinned || columnOrder.includes(CHOOSE_KEY)) return settings.pinned;
  return columns[0]?.side === "start" ? "start" : undefined;
};

/** Its place: the first, or the last at the end, unless `columnOrder` says it. */
const placeOf = (
  columns: readonly ShownColumn[],
  side: "start" | "end" | undefined,
  { columnOrder }: ChooseSources,
): number => {
  const at = columnOrder.indexOf(CHOOSE_KEY);
  if (at === -1) return side === "end" ? columns.length : 0;
  const before = new Set(columnOrder.slice(0, at));
  const groups = ["start", undefined, "end"] as const;
  const earlier = groups.slice(0, groups.indexOf(side));
  return columns.filter(
    (one) => earlier.includes(one.side) || (one.side === side && before.has(one.key)),
  ).length;
};

/** The columns that show, with the checkboxes at their place. */
export const withChoose = (
  columns: readonly ShownColumn[],
  sources: ChooseSources,
): readonly ShownColumn[] => {
  const { settings, cellTag, headerTag, language, timeZone } = sources;
  // Without columns there is nothing to choose.
  if (settings.hide || columns.length === 0) return columns;
  const side = sideOf(columns, sources);
  const column: ShownColumn = {
    key: CHOOSE_KEY,
    place: -1,
    title: "",
    description: undefined,
    type: "boolean",
    options: undefined,
    itemOptions: undefined,
    itemType: undefined,
    canBeEmpty: false,
    schema: undefined,
    format: undefined,
    unit: "milliseconds",
    derived: true,
    isShown: true,
    canShow: true,
    settings: { width: settings.width ?? WIDTH },
    filterType: undefined,
    menuTag: undefined,
    cellTag,
    headerTag,
    language,
    timeZone,
    yes: "",
    no: "",
    isNumeric: false,
    side,
    sort: false,
  };
  return columns.toSpliced(placeOf(columns, side, sources), 0, column);
};
