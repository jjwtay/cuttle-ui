/** The style variables of Material 3, from its tokens. */

/** What does not depend on a color. */
export const variables = `
  --cuttle-radius-control: 4px;
  --cuttle-radius-container: 12px;
  --cuttle-border-width: 1px;
  --cuttle-font-family: "Roboto", system-ui, sans-serif;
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
  --cuttle-duration-normal: 300ms;
  --cuttle-easing: cubic-bezier(0.2, 0, 0, 1);
  --cuttle-focus-width: 3px;
  --cuttle-focus-offset: 2px;
`;

const layer = (size: string, part: string): string =>
  `${size} color-mix(in srgb, var(--cuttle-color-shadow) ${part}, transparent)`;

/** What does: the elevations 1, 2, 3 and 4. */
export const derived = `
  --cuttle-shadow-1: ${layer("0 1px 2px 0", "30%")}, ${layer("0 1px 3px 1px", "15%")};
  --cuttle-shadow-2: ${layer("0 1px 2px 0", "30%")}, ${layer("0 2px 6px 2px", "15%")};
  --cuttle-shadow-3: ${layer("0 1px 3px 0", "30%")}, ${layer("0 4px 8px 3px", "15%")};
  --cuttle-shadow-4: ${layer("0 2px 3px 0", "30%")}, ${layer("0 6px 10px 4px", "15%")};
`;
