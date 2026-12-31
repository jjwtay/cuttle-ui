/** The color and the pattern of each series, the same in every chart. */
import { svg } from "../lit.js";

/** How many colors a theme has for them. After those, the first one comes again. */
const COLORS = 8;

/** The color of a series. `at` starts at 0, and `own` is what the app wants. */
export const colorOf = (at: number, own?: string): string =>
  own ?? `var(--cuttle-color-series-${(at % COLORS) + 1})`;

/** What lies over the color of a series, in a square of 8 by 8. The first one is plain. */
const PATTERNS = [
  "",
  "M-2 2L2 -2M0 8L8 0M6 10L10 6",
  "M-2 6L2 10M0 0L8 8M6 -2L10 2",
  // Two, so that a narrow bar has more than one.
  "M2 0V8M6 0V8",
  "M0 4H8",
  "M4 0V8M0 4H8",
  "M0 8L8 0M0 0L8 8",
  "M3 4h2",
] as const;

/** The patterns, for once in the shadow root of a chart. */
export const patternDefs: unknown = svg`<svg class="defs" width="0" height="0" aria-hidden="true">
  <defs>${PATTERNS.map(
    (path, at) =>
      svg`<pattern id="pattern-${at}" width="8" height="8" patternUnits="userSpaceOnUse">
        <path class="pattern" d=${path} />
      </pattern>`,
  )}</defs>
</svg>`;

/** What to fill the shape with that lies over the one in the color of a series. */
export const patternOf = (at: number): string => `url(#pattern-${at % COLORS})`;

/** How the line of a series is broken, when patterns show. The first one is whole. */
const DASHES = ["none", "7 5", "2 5", "12 4 2 4", "1 4", "16 5", "7 3 2 3 2 3", "4 3"] as const;

/** What the CSS needs to draw a series. */
export const lookOf = ({
  at,
  color,
}: {
  readonly at: number;
  readonly color?: string | undefined;
}): string => `--_series: ${colorOf(at, color)}; --_dash: ${DASHES[at % COLORS]}`;

/**
 * Patterns show when the app wants them, with `data-patterns` on `base`, and always in high
 * contrast mode, where all series have the same color.
 */
export const patternStyles = `
  .defs { position: absolute; }
  .pattern { fill: none; stroke: var(--cuttle-color-surface); stroke-width: 1.5; }
  [part="base"]:not([data-patterns]) .over { display: none; }
`;
export const forcedPatternStyles = `
  [part="base"] .over { display: inline !important; }
  .pattern { stroke: Canvas; }
`;
