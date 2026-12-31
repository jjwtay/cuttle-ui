/** The toolbar at a side of the page. The themes have it in two kinds: with a line, or floating. */
import { space } from "../internal/css.js";
import { SAFE } from "../internal/safe-area.js";

/** The long edge that is at the page. */
const INNER = {
  start: "inline-end",
  end: "inline-start",
  top: "block-end",
  bottom: "block-start",
} as const;

/** A line between the bar and the page, which does not make the bar wider. */
export const innerLine = (line: string): string =>
  Object.entries(INNER)
    .map(
      ([side, edge]) => `
  [data-side="${side}"] { border-${edge}: ${line}; padding-${edge}: calc(var(--_pad) - var(--cuttle-border-width)); }`,
    )
    .join("");

/**
 * A bar that floats above the page, in the middle of its side. `away` is how far from the edges of
 * the page, in pixels, and `round` is half of how wide the bar is.
 */
export const floating = ({ away, round }: { away: number; round: number }): string => `
  :host { padding: ${space(away)}; }
  [part="base"] { flex: 0 1 auto; max-width: 100%; max-height: 100%; margin: auto; border-radius: ${round}px; }
  [data-size="small"] { border-radius: 16px; }
  /* It moves away from the edges that a phone needs for itself, and does not get wider. */
  [data-side="start"] { border: 0; margin-inline-start: ${SAFE.inline}; }
  [data-side="end"] { border: 0; margin-inline-end: ${SAFE.inline}; }
  [data-side="bottom"] { border: 0; margin-block-end: ${SAFE.bottom}; }
`;

/** A bar of 32px. Goes after its normal size. */
export const skinnyToolbar = `
  [part="base"][data-size="small"] { --_pad: ${space(4)}; --_ends: ${space(4)}; gap: 2px; }
`;
