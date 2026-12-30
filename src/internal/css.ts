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

/**
 * A selector that wins from every other one in the component, as `!important` does. Unlike that, a
 * page can still change it with `::part()`.
 */
export const strong = (selector: string): string => `:is(${selector}, #strong)`;

/** A chosen chip is solid. One without a meaning gets the main color. */
export const chosenChip = `
  [data-selected] { border-color: transparent; background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-selected][data-intent="neutral"] { background-color: var(--cuttle-color-primary); color: var(--cuttle-color-on-primary); }
`;

/** An empty badge is a dot of this size, in pixels. */
export const dot = (size: number): string => `
  [part="base"]:not([data-has-content], [data-has-start]) {
    width: ${size}px;
    min-width: 0;
    height: ${size}px;
    padding: 0;
    border-radius: 99px;
  }
`;

/** The sizes of `--cuttle-space-1` to `--cuttle-space-6` in all of our themes. */
const STEPS = [4, 8, 12, 16, 24, 32];
/** The steps that together are a size, starting with the largest. */
const stepsOf = (size: number): readonly number[] | undefined => {
  if (STEPS.includes(size)) return [size];
  const large = STEPS.findLast((step) => size - step >= 4);
  return large && STEPS.includes(size - large) ? [large, size - large] : undefined;
};
/** A size in pixels, made of the steps, and at most 2px for an edge or a correction. */
const expressionOf = (size: number): string => {
  for (const extra of [0, -1, 1, -2, 2]) {
    const steps = stepsOf(size - extra);
    if (!steps) continue;
    const sum = steps.map((step) => `var(--cuttle-space-${STEPS.indexOf(step) + 1})`).join(" + ");
    if (extra === 0) return sum;
    return `${sum} ${extra < 0 ? "-" : "+"} ${Math.abs(extra)}px`;
  }
  throw new Error(`No spacing for ${size}px`);
};

/**
 * The size that a framework has, in pixels, but following the spacing of the theme: `space(15)` is
 * the fourth step without the edge of 1px. For what is between things, not for the things.
 */
export const space = (size: number): string => {
  if (Math.abs(size) < 4) throw new Error(`Too small to follow the spacing: ${size}px`);
  const expression = expressionOf(Math.abs(size));
  if (size < 0) return `calc(-1 * ${expression.includes(" ") ? `(${expression})` : expression})`;
  return expression.includes(" ") ? `calc(${expression})` : expression;
};
