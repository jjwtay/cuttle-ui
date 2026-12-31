/** Where a key goes to in rows of colors. Has no DOM, so that it can be tested by itself. */

/** Where the reader is. */
export interface TileKeyOptions {
  /** The index of the one with the focus. */
  readonly current: number;
  readonly count: number;
  /** How many are beside each other. */
  readonly across: number;
  readonly rtl: boolean;
}

/** The index that a key goes to, or `undefined` when it does not move here. */
export const tileAfter = (
  key: string,
  { current, count, across, rtl }: TileKeyOptions,
): number | undefined => {
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const steps: Readonly<Record<string, number>> = {
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1,
    ArrowDown: across,
    ArrowUp: -across,
  };
  const next = current + (steps[key] ?? Number.NaN);
  return next >= 0 && next < count ? next : undefined;
};
