/** The charts of the themes. Most frameworks have none, so they share what those that do agree on. */
import { mix } from "../internal/css.js";

const SERIES = "var(--cuttle-color-series-1)";
const SURFACE = "var(--cuttle-color-surface)";

/** For the sparkline. `line` is how thick it is, in pixels, and `area` how strong, in percent. */
export const sparklineCss = ({ line, area }: { line: number; area: number }): string => `
  :host { --_dot: ${line * 2 + 6}px; }
  [part="line"] { stroke: ${SERIES}; stroke-width: ${line}px; }
  [part="area"] { fill: ${mix(SERIES, `${area}%`)}; }
  [part~="bar"] { fill: ${mix(SERIES, "45%", SURFACE)}; }
  [part~="bar-last"] { fill: ${SERIES}; }
  [part="dot"] { border: 2px solid ${SURFACE}; background-color: ${SERIES}; }
`;

/** For the meter. `radius` is that of the bar, and the arc has round ends too when it has one. */
export const meterCss = (radius: string): string => `
  [part="base"] { --_radius: ${radius}; --_cap: ${radius === "0" ? "butt" : "round"}; }
`;
