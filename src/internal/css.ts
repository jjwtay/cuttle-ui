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

/** A chosen chip is solid. One without a meaning gets the main color. */
export const chosenChip = `
  [data-selected] { border-color: transparent; background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-selected][data-intent="neutral"] { background-color: var(--cuttle-color-primary); color: var(--cuttle-color-on-primary); }
`;
