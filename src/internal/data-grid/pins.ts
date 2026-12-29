/** Keeps columns in view at an edge while the others scroll sideways. */
import type { PropertySchema } from "./settings.js";
import type { ShownColumn } from "./shown-columns.js";
import type { GridState } from "./state.js";

/** What this needs to know of a column. */
interface PinnableColumn {
  readonly key: string;
  readonly settings: PropertySchema;
}

/** Where a column stays: what the reader has chosen, and otherwise what the app has set. */
export const pinnedSide = (
  { key, settings }: PinnableColumn,
  chosen: GridState["pinned"] = {},
): "start" | "end" | undefined => {
  const own = settings.pinnable !== false && Object.hasOwn(chosen, key) ? chosen[key] : undefined;
  if (own === "none") return undefined;
  return own === "start" || own === "end" ? own : settings.pinned;
};

/** The state after a press on the button: from nowhere to the start, to the end, and back. */
export const nextPin = (state: GridState, column: PinnableColumn): GridState => {
  const { pinned, ...others } = state;
  const side = pinnedSide(column, pinned);
  const next = side === "start" ? "end" : side === "end" ? "none" : "start";
  const { [column.key]: _, ...rest } = pinned ?? {};
  // Only what is different from the settings, so that the rest follows the app.
  const isDefault = next === (column.settings.pinned ?? "none");
  const all: NonNullable<GridState["pinned"]> = isDefault ? rest : { ...rest, [column.key]: next };
  return Object.keys(all).length > 0 ? { ...others, pinned: all } : others;
};

/** Where a cell stays. */
export interface Pin {
  readonly side: "start" | "end";
}

/** What the columns at the edges cover, in pixels. */
export interface Covered {
  readonly start: number;
  readonly end: number;
  /** The places of those that stay. The others had no room. */
  readonly stays: ReadonlySet<number>;
}

/** What is left for the columns that scroll, in pixels. */
const LEAST = 100;

/** Those at the start first, and those at the end last. Otherwise the order stays. */
export const inPlace = (columns: readonly ShownColumn[]): readonly ShownColumn[] => {
  const at = (side: "start" | "end" | undefined): readonly ShownColumn[] =>
    columns.filter((column) => column.side === side);
  return [...at("start"), ...at(undefined), ...at("end")];
};

/** For each cell of a row. The checkboxes stay when a column at the start does. */
export const pinsOf = (
  columns: readonly ShownColumn[],
  hasChoice: boolean,
): readonly (Pin | undefined)[] => {
  const pinned = columns.map(({ side }) => side);
  const sides: readonly (Pin["side"] | undefined)[] = hasChoice
    ? [pinned[0] === "start" ? "start" : undefined, ...pinned]
    : pinned;
  return sides.map((side) => (side ? { side } : undefined));
};

/**
 * The CSS of a cell that can stay. `placePins` sets the variables of those that do: the distance, the
 * line beside those that scroll, and that it lies over them. A cell without them scrolls.
 */
export const pinStyle = (pin: Pin | undefined, at: number): string =>
  pin
    ? `inset-inline-${pin.side}: var(--_pin-${at}, auto); --_edge: var(--_edge-${at}); --_lap: var(--_lap-${at}); --_level: var(--_level-${at})`
    : "";

/**
 * Lets as many columns stay as there is room for, from the widths of the headers. The others scroll,
 * so that there is always something left that scrolls.
 */
export const placePins = (
  base: HTMLElement,
  {
    widths,
    pins,
    room,
    first,
  }: {
    readonly widths: readonly number[];
    readonly pins: readonly (Pin | undefined)[];
    readonly room: number;
    /** The places that go before the others, such as what the reader has pinned. */
    readonly first: readonly number[];
  },
): Covered => {
  const stays = new Set<number>();
  let free = room - LEAST;
  for (const at of new Set([...first, ...pins.keys()])) {
    const width = widths[at];
    if (!pins[at] || width === undefined || width > free) continue;
    stays.add(at);
    free -= width;
  }
  const covered = { start: 0, end: 0 };
  const places = [...pins.keys()];
  const last = {
    start: places.findLast((at) => stays.has(at) && pins[at]?.side === "start"),
    end: places.find((at) => stays.has(at) && pins[at]?.side === "end"),
  };
  const set = (name: string, at: number, value: string | null): void =>
    base.style.setProperty(`--_${name}-${at}`, value);
  const place = (at: number, side: "start" | "end"): void => {
    if (pins[at]?.side !== side) return;
    const isOn = stays.has(at);
    set("pin", at, isOn ? `${covered[side]}px` : null);
    set("edge", at, isOn && last[side] === at ? "var(--_line)" : null);
    // Over the line of the column before it, so that there are not two.
    set("lap", at, isOn && side === "end" && last.end === at ? "-1px" : null);
    set("level", at, isOn ? "2" : null);
    if (isOn) covered[side] += widths[at] ?? 0;
  };
  for (const at of places) place(at, "start");
  for (const at of places.toReversed()) place(at, "end");
  return { ...covered, stays };
};
