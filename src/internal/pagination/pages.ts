/** Which page numbers to show. Has no DOM, so that it can be tested by itself. */

/** A page number, or the place where some are left out. */
export type PageEntry = number | "gap";

const range = (from: number, to: number): number[] =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);

/**
 * The first page, the last page, and those around the current one. Their number stays the same, so
 * that the buttons do not move while the reader goes through the pages.
 */
export const pagesToShow = (current: number, count: number, around = 1): readonly PageEntry[] => {
  // The first, the last, two gaps, the current one and those around it.
  const length = 2 * around + 5;
  if (count <= length) return range(1, count);
  const from = Math.max(3, Math.min(current - around, count - 2 * around - 2));
  const to = Math.min(count - 2, Math.max(current + around, 2 * around + 3));
  // A gap of one page would take as much room as the page itself.
  return [1, from > 3 ? "gap" : 2, ...range(from, to), to < count - 2 ? "gap" : count - 1, count];
};
