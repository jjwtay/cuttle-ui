/** The style variables of shadcn/ui, with the default scales of Tailwind. */

/** What does not depend on a color. */
export const variables = `
  --cuttle-radius-control: 8px;
  --cuttle-radius-container: 10px;
  --cuttle-border-width: 1px;
  --cuttle-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
    "Noto Sans", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol",
    "Noto Color Emoji";
  --cuttle-font-size-sm: 0.75rem;
  --cuttle-font-size-md: 0.875rem;
  --cuttle-font-size-lg: 1rem;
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
  --cuttle-duration-normal: 200ms;
  --cuttle-easing: cubic-bezier(0.4, 0, 0.2, 1);
  --cuttle-focus-width: 3px;
  --cuttle-focus-offset: 0px;
`;

const layer = (size: string, opacity: number): string =>
  `${size} color-mix(in srgb, var(--cuttle-color-shadow) ${opacity}%, transparent)`;

/** What does: the shadows xs, sm, md and lg of Tailwind. */
export const derived = `
  --cuttle-shadow-1: ${layer("0 1px 2px 0", 5)};
  --cuttle-shadow-2: ${layer("0 1px 3px 0", 10)}, ${layer("0 1px 2px -1px", 10)};
  --cuttle-shadow-3: ${layer("0 4px 6px -1px", 10)}, ${layer("0 2px 4px -2px", 10)};
  --cuttle-shadow-4: ${layer("0 10px 15px -3px", 10)}, ${layer("0 4px 6px -4px", 10)};
`;
