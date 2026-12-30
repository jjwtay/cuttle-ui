/** The edges of the screen that a phone needs for itself, such as for the clock. */

const edge = (side: string): string => `env(safe-area-inset-${side}, 0px)`;

/**
 * How far to keep from each edge. It is 0 in a browser window. An app that is opened from the home
 * screen can use the whole screen, and then the phone says how much. A page can set the variables.
 */
export const SAFE = {
  top: `var(--cuttle-safe-top, ${edge("top")})`,
  bottom: `var(--cuttle-safe-bottom, ${edge("bottom")})`,
  /** At both sides, because a phone that lies on its side needs the same at each. */
  inline: `var(--cuttle-safe-inline, max(${edge("left")}, ${edge("right")}))`,
} as const;
