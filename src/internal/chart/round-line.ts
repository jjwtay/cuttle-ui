/** A round line through points that are equally far apart. Our own, so that it needs no package. */

/** A place in a drawing. */
export type Point = readonly [x: number, y: number];

/** How steep the line is in a point, from the steps before and after it. A top is flat. */
const slopeBetween = (before: number, after: number): number => {
  if (before * after <= 0) return 0;
  const least = Math.min(Math.abs(before), Math.abs(after), Math.abs(before + after) / 4);
  return 2 * Math.sign(after) * least;
};

/** The same for the first and the last point, from the only step and the slope at its other side. */
const slopeAtEnd = (step = 0, next = step): number => (3 * step - next) / 2;

/** The path of the line. It never goes higher or lower than the points themselves. */
export const roundLine = (points: readonly Point[]): string => {
  const [first, second] = points;
  if (!first) return "";
  // A line without a length shows as a dot, when its ends are round.
  if (!second) return `M${first.join(" ")}h0`;
  const steps = points.slice(1).map(([, y], at) => y - (points[at]?.[1] ?? y));
  const inner = steps.slice(1).map((step, at) => slopeBetween(steps[at] ?? 0, step));
  const slopes = [slopeAtEnd(steps[0], inner[0]), ...inner, slopeAtEnd(steps.at(-1), inner.at(-1))];
  const third = (second[0] - first[0]) / 3;
  const curves = points.slice(1).map(([x, y], at) => {
    const [x0, y0] = points[at] ?? first;
    const [from = 0, to = 0] = slopes.slice(at, at + 2);
    return `C${x0 + third} ${y0 + from / 3} ${x - third} ${y - to / 3} ${x} ${y}`;
  });
  return `M${first.join(" ")}${curves.join("")}`;
};
