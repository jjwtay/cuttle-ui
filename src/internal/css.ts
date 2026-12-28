/** Short ways to write the CSS that themes use most. */

/** A color mixed into another one, or made transparent. `part` is a percentage or a `calc()`. */
export const mix = (color: string, part: string, into = "transparent"): string =>
  `color-mix(in srgb, ${color} ${part}, ${into})`;

/** A part of the main text color, for tints, lines and disabled controls. */
export const ink = (part: string, into?: string): string =>
  mix("var(--cuttle-color-on-surface)", part, into);

/** A faint tint of a color that is as visible in dark color themes as in light ones. */
export const tint = (color: string, percent: number, into?: string): string =>
  mix(color, `calc(${percent}% * var(--cuttle-color-tint-scale))`, into);
