/** Calculates which rows are in view, and how far to scroll for one. All have the same height. */

/** What the reader sees of the rows. */
export interface View {
  /** How far the rows are scrolled. */
  readonly top: number;
  /** The room for rows. */
  readonly height: number;
  readonly rowHeight: number;
  readonly count: number;
}

/** The first and the last row to draw, with some more on both sides. */
export const rowsInView = (view: View, more: number): { first: number; last: number } => {
  const { height, rowHeight, count } = view;
  if (count === 0 || rowHeight <= 0) return { first: 0, last: -1 };
  const top = Math.max(0, Math.min(view.top, count * rowHeight - height));
  return {
    first: Math.max(0, Math.floor(top / rowHeight) - more),
    last: Math.min(count - 1, Math.ceil((top + height) / rowHeight) - 1 + more),
  };
};

/** Where to scroll to, so that the whole row is in view. */
export const offsetFor = (row: number, { top, height, rowHeight }: View): number =>
  Math.min(row * rowHeight, Math.max(top, (row + 1) * rowHeight - height));
