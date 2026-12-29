/** Calculates which rows a page has. */

/** One page. */
export interface GridPage {
  /** Its number, from 1. */
  readonly page: number;
  /** How many there are. At least one. */
  readonly pages: number;
  /** Its first row, from 0, and the one after its last. */
  readonly start: number;
  readonly end: number;
}

/** The page that was asked for, or the closest one that exists. Without a size there is only one. */
export const pageAt = ({
  count,
  size,
  page,
}: {
  readonly count: number;
  readonly size: number | undefined;
  readonly page: number;
}): GridPage => {
  if (!size) return { page: 1, pages: 1, start: 0, end: count };
  const pages = Math.max(1, Math.ceil(count / size));
  const number = Math.min(pages, Math.max(1, Math.trunc(page) || 1));
  const start = (number - 1) * size;
  return { page: number, pages, start, end: Math.min(count, start + size) };
};

/** The size that the reader has chosen, when the app still has it, or else the first one. */
export const pageSizeOf = (
  sizes: readonly number[],
  chosen: number | undefined,
): number | undefined => sizes.find((size) => size === chosen) ?? sizes[0];
