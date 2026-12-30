/** The bars on the timeline, as one drawing. Has no DOM, so that it can be tested by itself. */

/** How high the drawing is. It is as wide as there are bars. */
export const BARS_HEIGHT = 100;

/** A path with a bar for each number. The highest is as high as the drawing. */
export const barsPath = (values: readonly number[]): string => {
  const heights = values.map((value) => (value > 0 && Number.isFinite(value) ? value : 0));
  const highest = heights.reduce((high, height) => Math.max(high, height), 0);
  return heights
    .map((height, at) => {
      if (height === 0) return "";
      const top = Number((BARS_HEIGHT * (1 - height / highest)).toFixed(2));
      return `M${at} ${BARS_HEIGHT}V${top}H${at + 1}V${BARS_HEIGHT}Z`;
    })
    .join("");
};
