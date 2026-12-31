/** Leaves out the points of a line that nobody can see, so that it can have a million of them. */

/** This many for each pixel are drawn as they are. */
const PER_PIXEL = 4;

/**
 * The rows to draw. Where there are more than the screen has pixels, those are the first, the last,
 * the lowest and the highest one of each pixel, so the line looks the same.
 */
export const thinned = (values: Float64Array, x: (row: number) => number): readonly number[] => {
  const last = values.length - 1;
  if (values.length <= PER_PIXEL * Math.abs(x(last) - x(0)) + PER_PIXEL) return [...values.keys()];
  const kept: number[] = [];
  let pixel = Number.NaN;
  let [first, low, high, end] = [-1, -1, -1, -1];
  const finish = (): void => {
    if (first < 0) return;
    for (const row of [first, Math.min(low, high), Math.max(low, high), end])
      if (row !== kept.at(-1)) kept.push(row);
    first = -1;
  };
  for (const [row, value] of values.entries()) {
    if (Number.isNaN(value)) {
      finish();
      // One is enough for a gap.
      if (!Number.isNaN(values[kept.at(-1) ?? -1] ?? 0)) kept.push(row);
      continue;
    }
    const at = Math.floor(x(row));
    if (first < 0 || at !== pixel) {
      finish();
      pixel = at;
      [first, low, high] = [row, row, row];
    }
    if (value < (values[low] ?? 0)) low = row;
    if (value > (values[high] ?? 0)) high = row;
    end = row;
  }
  finish();
  return kept;
};
