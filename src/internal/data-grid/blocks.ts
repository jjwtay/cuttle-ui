/** Calculates which rows to ask a server for, and puts them in their place. */

/** Rows from a server. Those that are still to come are missing. */
export type SparseRows = readonly (object | undefined)[];

/** From the first to the last row, both counted from 0. */
export interface RowRange {
  readonly first: number;
  readonly last: number;
}

/** How many rows to ask for at once, unless there are pages. */
export const BLOCK = 50;

/** The blocks that have a row in view and miss one. Those beside each other are one range. */
export const missingRanges = ({
  first,
  last,
  count,
  size,
  has,
}: RowRange & {
  readonly count: number;
  readonly size: number;
  readonly has: (index: number) => boolean;
}): readonly RowRange[] => {
  const ranges: RowRange[] = [];
  const end = Math.min(last, count - 1);
  for (let from = Math.floor(first / size) * size; from <= end; from += size) {
    const to = Math.min(from + size, count) - 1;
    let at = from;
    while (at <= to && has(at)) at += 1;
    if (at > to) continue;
    const before = ranges.at(-1);
    if (before?.last === from - 1) ranges[ranges.length - 1] = { first: before.first, last: to };
    else ranges.push({ first: from, last: to });
  }
  return ranges;
};

/** Whether no row is still to come. */
export const isWhole = (rows: SparseRows): boolean => {
  // Not `every`, which skips what is missing.
  for (let at = 0; at < rows.length; at += 1) if (rows[at] === undefined) return false;
  return true;
};

/** Those that are there. */
export const present = (rows: SparseRows): readonly object[] =>
  rows.filter((row) => row !== undefined);

/** The rows with this many places. */
export const sized = (rows: SparseRows, count: number): SparseRows => {
  const next = rows.slice(0, count);
  next.length = count;
  return next;
};

/** The rows with others from a place on. */
export const withRows = (rows: SparseRows, first: number, more: readonly object[]): SparseRows => {
  const next = rows.slice();
  for (const [at, row] of more.entries()) next[first + at] = row;
  return next;
};
