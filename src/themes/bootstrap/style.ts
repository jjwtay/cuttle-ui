/** The style variables of Bootstrap. */

/** What does not depend on a color. */
export const variables = `
  --cuttle-radius-control: 6px;
  --cuttle-radius-container: 6px;
  --cuttle-border-width: 1px;
  --cuttle-font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans",
    "Liberation Sans", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
  --cuttle-font-size-sm: 0.875rem;
  --cuttle-font-size-md: 1rem;
  --cuttle-font-size-lg: 1.25rem;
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
  --cuttle-duration-normal: 300ms;
  --cuttle-easing: ease-in-out;
  --cuttle-focus-width: 4px;
  --cuttle-focus-offset: 0px;
`;

const layer = (size: string, part: string): string =>
  `${size} color-mix(in srgb, var(--cuttle-color-shadow) ${part}, transparent)`;

/** What does: `shadow-sm`, `shadow` and `shadow-lg`. */
export const derived = `
  --cuttle-shadow-1: ${layer("0 2px 4px", "7.5%")};
  --cuttle-shadow-2: ${layer("0 8px 16px", "15%")};
  --cuttle-shadow-3: ${layer("0 8px 16px", "15%")};
  --cuttle-shadow-4: ${layer("0 16px 48px", "17.5%")};
`;
