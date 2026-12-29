/** Keeps columns in view at an edge while the others scroll sideways. */
import type { ShownColumn } from "./shown-columns.js";

/** Where a cell stays. */
export interface Pin {
  readonly side: "start" | "end";
  /** Whether it is the one beside those that scroll. */
  readonly isLast: boolean;
}

/** What the columns at the edges cover, in pixels. */
export interface Covered {
  readonly start: number;
  readonly end: number;
}

/** Those at the start first, and those at the end last. Otherwise the order stays. */
export const inPlace = (columns: readonly ShownColumn[]): readonly ShownColumn[] => {
  const at = (side: "start" | "end" | undefined): readonly ShownColumn[] =>
    columns.filter(({ settings }) => settings.pinned === side);
  const rest = columns.filter(
    ({ settings }) => settings.pinned !== "start" && settings.pinned !== "end",
  );
  return [...at("start"), ...rest, ...at("end")];
};

/** For each cell of a row. The checkboxes stay when a column at the start does. */
export const pinsOf = (
  columns: readonly ShownColumn[],
  hasChoice: boolean,
): readonly (Pin | undefined)[] => {
  const pinned = columns.map(({ settings }) => settings.pinned);
  const sides = hasChoice ? [pinned[0] === "start" ? "start" : undefined, ...pinned] : pinned;
  return sides.map((side, at) => {
    if (side === "start") return { side, isLast: sides[at + 1] !== "start" };
    return side === "end" ? { side, isLast: sides[at - 1] !== "end" } : undefined;
  });
};

/** The CSS of a cell that stays. Its distance is a variable, because it follows the widths. */
export const pinStyle = (pin: Pin | undefined, at: number): string =>
  pin ? `inset-inline-${pin.side}: var(--_pin-${at})` : "";

/**
 * Sets the distances from the widths of the headers. When the columns would take more than half of
 * the room, they scroll with the others.
 */
export const placePins = (
  base: HTMLElement,
  {
    widths,
    pins,
    room,
  }: {
    readonly widths: readonly number[];
    readonly pins: readonly (Pin | undefined)[];
    readonly room: number;
  },
): Covered => {
  const covered = { start: 0, end: 0 };
  const place = (at: number, side: "start" | "end"): void => {
    if (pins[at]?.side !== side) return;
    base.style.setProperty(`--_pin-${at}`, `${covered[side]}px`);
    covered[side] += widths[at] ?? 0;
  };
  for (const at of pins.keys()) place(at, "start");
  for (const at of [...pins.keys()].toReversed()) place(at, "end");
  const sum = covered.start + covered.end;
  const isOn = sum > 0 && sum <= room / 2;
  base.toggleAttribute("data-pinning", isOn);
  return isOn ? covered : { start: 0, end: 0 };
};
