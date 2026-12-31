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

/** What a theme can change about a chart. */
interface ChartLook {
  /** The corners of bars, in pixels. */
  readonly bars: number;
  /** The line at zero. Default: as the grid. */
  readonly axis?: string;
  /** The corners of the box with the values. Default: those of a control. */
  readonly tip?: string;
  /** A dark box with light text, as the tooltip of the framework. */
  readonly isTipDark?: boolean;
  /** Has the values at the end instead of at the start. */
  readonly isAtEnd?: boolean;
}

/** For the chart. */
export const chartCss = ({ bars, axis, tip, isTipDark, isAtEnd }: ChartLook): string => `
  [part="base"] {
    --_bar-radius: ${bars};
    --_values-at: ${isAtEnd ? "end" : "start"};
    ${axis ? `--_axis: ${axis};` : ""}
    ${tip ? `--_tip-radius: ${tip};` : ""}
    ${
      isTipDark
        ? `--_tip: ${mix("var(--cuttle-color-on-surface)", "92%", SURFACE)};
    --_tip-ink: ${SURFACE};
    --_tip-border: transparent;`
        : ""
    }
  }
  ${
    // On a dark box, the color of a series needs its own surface behind it.
    isTipDark
      ? `[part="tip"] [part="mark"] { padding: 1px; border-radius: 2px; background-color: ${SURFACE}; }`
      : ""
  }
`;

/** For the donut. `corner` is how round its slices are, where a circle has a radius of 100. */
export const donutCss = (corner: number): string => `
  [part="base"] { --_corner: ${corner}; }
`;
