/** The drawings of a chart: bars with one round end, dots with a shape for each series, patterns. */
import { symbol, symbolCircle, symbolDiamond, symbolSquare, symbolTriangle } from "d3-shape";

const SVG = "http://www.w3.org/2000/svg";

/** An SVG element with attributes. */
export const draw = (name, attributes = {}, ...children) => {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes))
    if (value !== undefined) element.setAttribute(key, value);
  element.append(...children);
  return element;
};

/**
 * One bar, from `from` to `to` along the values, and round at `to`. `at` and `size` are along the
 * groups. For a bar that lies down, both change places.
 */
export const barPath = ({ at, size, from, to, radius, isLying }) => {
  const point = (a, b) => (isLying ? `${b} ${a}` : `${a} ${b}`);
  const round = Math.min(radius, size / 2, Math.abs(to - from));
  const inner = to + Math.sign(from - to) * round;
  const end = at + size;
  return (
    `M${point(at, from)}L${point(at, inner)}Q${point(at, to)} ${point(at + round, to)}` +
    `L${point(end - round, to)}Q${point(end, to)} ${point(end, inner)}L${point(end, from)}Z`
  );
};

const SHAPES = [symbolCircle, symbolSquare, symbolTriangle, symbolDiamond];
/** A dot. Every series has another shape, so that the color is not the only difference. */
export const dotPath = (index, size = 70) => symbol(SHAPES[index % SHAPES.length], size)();

/** How the line of a series is broken, when patterns show. */
export const DASHES = [undefined, "7 5", "2 5", "12 4 2 4", "1 4", "16 5", "7 3 2 3 2 3", "4 3"];

/** What lies over the fill of a series, when patterns show. The first one is plain. */
const PATTERNS = [
  "",
  "M-2 2L2 -2M0 8L8 0M6 10L10 6",
  "M-2 6L2 10M0 0L8 8M6 -2L10 2",
  "M4 0V8",
  "M0 4H8",
  "M4 0V8M0 4H8",
  "M0 8L8 0M0 0L8 8",
  "M3 4h2",
];
/** The patterns, for `<defs>`. `id` keeps those of two charts apart. */
export const patterns = (id, indexes) =>
  indexes
    .filter((index) => PATTERNS[index % 8])
    .map((index) =>
      draw(
        "pattern",
        { id: `${id}-${index}`, width: 8, height: 8, patternUnits: "userSpaceOnUse" },
        draw("path", { class: "pattern", d: PATTERNS[index % 8] }),
      ),
    );
export const hasPattern = (index) => PATTERNS[index % 8] !== "";
