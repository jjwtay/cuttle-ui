/** Finds the cell that a key goes to. */

/** A cell. Row 0 has the headers. */
export interface Place {
  readonly row: number;
  readonly column: number;
}

/** The size of the grid. */
export interface Extent {
  readonly lastRow: number;
  readonly lastColumn: number;
  /** How many rows a page has. */
  readonly page: number;
  readonly isRtl: boolean;
}

/** Where a key goes from a cell, which can be past the edge. Nothing for another key. */
export const placeAfter = (
  { key, ctrlKey, altKey, metaKey, shiftKey }: KeyboardEvent,
  { row, column }: Place,
  { lastRow, lastColumn, page, isRtl }: Extent,
): Place | undefined => {
  if (altKey || metaKey || shiftKey) return undefined;
  if (ctrlKey) {
    if (key === "Home") return { row: 0, column: 0 };
    return key === "End" ? { row: lastRow, column: lastColumn } : undefined;
  }
  const forward = isRtl ? -1 : 1;
  const places: Readonly<Record<string, Place>> = {
    ArrowDown: { row: row + 1, column },
    ArrowUp: { row: row - 1, column },
    ArrowRight: { row, column: column + forward },
    ArrowLeft: { row, column: column - forward },
    Home: { row, column: 0 },
    End: { row, column: lastColumn },
    PageDown: { row: row + page, column },
    // Not to the headers at once.
    PageUp: { row: Math.max(Math.min(row, 1), row - page), column },
  };
  return Object.hasOwn(places, key) ? places[key] : undefined;
};
