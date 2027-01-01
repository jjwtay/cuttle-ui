/** How many rows a page of a data grid has. */

/** The size that the reader has chosen, when the app still has it, or else the first one. */
export const pageSizeOf = (
  sizes: readonly number[],
  chosen: number | undefined,
): number | undefined => sizes.find((size) => size === chosen) ?? sizes[0];
