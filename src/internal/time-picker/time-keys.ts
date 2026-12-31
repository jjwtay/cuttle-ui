/** Where a key goes to in the choices of each design. Has no DOM, so that it can be tested by itself. */
import type { TimeView } from "./time-view.js";

/** How many tiles are beside each other. */
export const ACROSS = 6;

/** Where the reader is. */
export interface TimeKeyOptions {
  readonly view: TimeView;
  /** The index of the one with the focus. */
  readonly current: number;
  /** Which ones can be chosen. */
  readonly usable: readonly boolean[];
  readonly rtl: boolean;
}

const LIST: Readonly<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };
/** Clockwise is later, also in a language that is written from right to left. */
const CLOCK: Readonly<Record<string, number>> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
};
const tiles = (rtl: boolean): Readonly<Record<string, number>> => ({
  ArrowDown: ACROSS,
  ArrowUp: -ACROSS,
  ArrowRight: rtl ? -1 : 1,
  ArrowLeft: rtl ? 1 : -1,
});

/** The index that a key goes to, or `undefined` when it does not move here. */
export const cellAfter = (
  key: string,
  { view, current, usable, rtl }: TimeKeyOptions,
): number | undefined => {
  const [first, last] = [usable.indexOf(true), usable.lastIndexOf(true)];
  if (first < 0) return undefined;
  if (key === "Home") return first;
  if (key === "End") return last;
  const step = (view === "tiles" ? tiles(rtl) : view === "clock" ? CLOCK : LIST)[key];
  if (!step) return undefined;
  const goesAround = view !== "tiles" && view !== "wheels";
  const count = usable.length;
  for (let index = current + step, tries = 0; tries < count; index += step, tries++) {
    const at = goesAround ? (index + count) % count : index;
    if (at < 0 || at >= count) return undefined;
    if (usable[at]) return at;
  }
  return undefined;
};
