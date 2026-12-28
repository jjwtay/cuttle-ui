/** The style variables of Material UI, from its default theme. */

/** What does not depend on a color. */
export const variables = `
  --cuttle-radius-control: 4px;
  --cuttle-radius-container: 4px;
  --cuttle-border-width: 1px;
  --cuttle-font-family: "Roboto", "Helvetica", "Arial", sans-serif;
  --cuttle-font-size-sm: 0.8125rem;
  --cuttle-font-size-md: 0.875rem;
  --cuttle-font-size-lg: 0.9375rem;
  --cuttle-line-height: 1.5;
  --cuttle-font-weight-normal: 400;
  --cuttle-font-weight-strong: 500;
  --cuttle-space-1: 4px;
  --cuttle-space-2: 8px;
  --cuttle-space-3: 12px;
  --cuttle-space-4: 16px;
  --cuttle-space-5: 24px;
  --cuttle-space-6: 32px;
  --cuttle-duration-fast: 150ms;
  --cuttle-duration-normal: 250ms;
  --cuttle-easing: cubic-bezier(0.4, 0, 0.2, 1);
  --cuttle-focus-width: 2px;
  --cuttle-focus-offset: 2px;
`;

/** One of the 24 shadows of Material, which each have three layers. */
const shadow = (umbra: string, penumbra: string, ambient: string): string =>
  [
    [umbra, 20],
    [penumbra, 14],
    [ambient, 12],
  ]
    .map(
      ([size, opacity]) =>
        `${size} color-mix(in srgb, var(--cuttle-color-shadow) ${opacity}%, transparent)`,
    )
    .join(", ");

/** What does: the shadows 2, 4, 8 and 24 of Material. */
export const derived = `
  --cuttle-shadow-1: ${shadow("0 3px 1px -2px", "0 2px 2px 0", "0 1px 5px 0")};
  --cuttle-shadow-2: ${shadow("0 2px 4px -1px", "0 4px 5px 0", "0 1px 10px 0")};
  --cuttle-shadow-3: ${shadow("0 5px 5px -3px", "0 8px 10px 1px", "0 3px 14px 2px")};
  --cuttle-shadow-4: ${shadow("0 11px 15px -7px", "0 24px 38px 3px", "0 9px 46px 8px")};
`;
