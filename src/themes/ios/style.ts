/** The style variables of iOS 26, from Apple's guidelines and from Framework7. */

/** What does not depend on a color. Apple does not allow anyone to send its font along. */
export const variables = `
  --cuttle-radius-control: 22px;
  --cuttle-radius-container: 26px;
  --cuttle-border-width: 1px;
  --cuttle-font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro", Inter, system-ui,
    "Helvetica Neue", sans-serif;
  --cuttle-font-size-sm: 0.9375rem;
  --cuttle-font-size-md: 1.0625rem;
  --cuttle-font-size-lg: 1.0625rem;
  --cuttle-font-weight-strong: 600;
  --cuttle-space-1: 4px;
  --cuttle-space-2: 8px;
  --cuttle-space-3: 12px;
  --cuttle-space-4: 16px;
  --cuttle-space-5: 24px;
  --cuttle-space-6: 32px;
  --cuttle-duration-fast: 200ms;
  --cuttle-duration-normal: 350ms;
  --cuttle-easing: cubic-bezier(0.32, 0.72, 0, 1);
  --cuttle-focus-width: 2px;
  --cuttle-focus-offset: 2px;
`;

const layer = (size: string, part: number): string =>
  `${size} color-mix(in srgb, var(--cuttle-color-shadow) calc(${part}% * var(--cuttle-color-tint-scale)), transparent)`;

/** What does. A group in the page has none: it has another color than the page. */
export const derived = `
  --cuttle-shadow-1: ${layer("0 1px 3px", 8)};
  --cuttle-shadow-2: ${layer("0 2px 14px", 10)};
  --cuttle-shadow-3: ${layer("0 4px 32px", 18)};
  --cuttle-shadow-4: ${layer("0 12px 48px", 22)};
`;
