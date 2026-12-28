/** The style variables of Fluent 2, from its tokens. */

/** What does not depend on a color. */
export const variables = `
  --cuttle-radius-control: 4px;
  --cuttle-radius-container: 8px;
  --cuttle-border-width: 1px;
  --cuttle-font-family: "Segoe UI", "Segoe UI Web (West European)", -apple-system, BlinkMacSystemFont,
    Roboto, "Helvetica Neue", sans-serif;
  --cuttle-font-size-sm: 0.75rem;
  --cuttle-font-size-md: 0.875rem;
  --cuttle-font-size-lg: 1rem;
  --cuttle-line-height: 1.5;
  --cuttle-font-weight-normal: 400;
  --cuttle-font-weight-strong: 600;
  --cuttle-space-1: 4px;
  --cuttle-space-2: 8px;
  --cuttle-space-3: 12px;
  --cuttle-space-4: 16px;
  --cuttle-space-5: 24px;
  --cuttle-space-6: 32px;
  --cuttle-duration-fast: 100ms;
  --cuttle-duration-normal: 200ms;
  --cuttle-easing: cubic-bezier(0.33, 0, 0.67, 1);
  --cuttle-focus-width: 2px;
  --cuttle-focus-offset: 0px;
`;

const layer = (size: string, part: string): string =>
  `${size} color-mix(in srgb, var(--cuttle-color-shadow) ${part}, transparent)`;

/** What does: `shadow4`, `shadow8`, `shadow16` and `shadow64`. */
export const derived = `
  --cuttle-shadow-1: ${layer("0 0 2px", "calc(12% * var(--cuttle-color-tint-scale))")}, ${layer("0 2px 4px", "calc(14% * var(--cuttle-color-tint-scale))")};
  --cuttle-shadow-2: ${layer("0 0 2px", "calc(12% * var(--cuttle-color-tint-scale))")}, ${layer("0 4px 8px", "calc(14% * var(--cuttle-color-tint-scale))")};
  --cuttle-shadow-3: ${layer("0 0 2px", "calc(12% * var(--cuttle-color-tint-scale))")}, ${layer("0 8px 16px", "calc(14% * var(--cuttle-color-tint-scale))")};
  --cuttle-shadow-4: ${layer("0 0 8px", "calc(12% * var(--cuttle-color-tint-scale))")}, ${layer("0 32px 64px", "calc(14% * var(--cuttle-color-tint-scale))")};
`;
