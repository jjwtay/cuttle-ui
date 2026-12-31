/** The one shared list of variables, with the default of each. See THEME-CONTRACT.md. */

/** The meanings that a color can have. */
export const INTENTS = [
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
  "info",
  "neutral",
] as const;

/** What a component is for, which decides its color. */
export type Intent = (typeof INTENTS)[number];

/**
 * A default for the root of the page, or `null` when it has to be calculated from other colors.
 * Those are in `intents.ts`: a calculation on the root would not follow a nested color theme.
 */
export type Default = string | null;

const intentDefaults = (
  intent: Intent,
  color: string,
  on: string,
  shift: "black" | "white",
): Readonly<Record<string, Default>> => ({
  [`--cuttle-color-${intent}`]: color,
  [`--cuttle-color-on-${intent}`]: on,
  [`--cuttle-color-${intent}-hover`]: null,
  [`--cuttle-color-${intent}-shift`]: shift,
  [`--cuttle-color-${intent}-soft`]: null,
  [`--cuttle-color-on-${intent}-soft`]: null,
  [`--cuttle-color-${intent}-text`]: null,
});

/** What a color theme sets. */
export const COLOR_VARIABLES: Readonly<Record<string, Default>> = {
  ...intentDefaults("primary", "#1d4ed8", "#ffffff", "black"),
  ...intentDefaults("secondary", "#6d28d9", "#ffffff", "black"),
  ...intentDefaults("success", "#15803d", "#ffffff", "black"),
  ...intentDefaults("warning", "#fbbf24", "#1c1917", "white"),
  ...intentDefaults("danger", "#b91c1c", "#ffffff", "black"),
  ...intentDefaults("info", "#0369a1", "#ffffff", "black"),
  ...intentDefaults("neutral", "#e5e5e5", "#171717", "black"),
  "--cuttle-color-surface": "#ffffff",
  "--cuttle-color-surface-raised": "#ffffff",
  "--cuttle-color-on-surface": "#171717",
  "--cuttle-color-on-surface-muted": "#525252",
  "--cuttle-color-border": "#d4d4d4",
  "--cuttle-color-border-control": null,
  "--cuttle-color-focus": null,
  "--cuttle-color-shadow": "#000000",
  "--cuttle-color-scrim": "rgb(0 0 0 / 50%)",
  "--cuttle-color-tint-scale": "1",
  "--cuttle-color-hover-toward": "black",
  "--cuttle-color-field-fill": "transparent",
  // Can be seen on a light and on a dark surface, for a color theme without its own.
  "--cuttle-color-series-1": "#3b82f6",
  "--cuttle-color-series-2": "#b85000",
  "--cuttle-color-series-3": "#be3380",
  "--cuttle-color-series-4": "#ba8a00",
  "--cuttle-color-series-5": "#04a6a2",
  "--cuttle-color-series-6": "#f25a54",
  "--cuttle-color-series-7": "#a372f4",
  "--cuttle-color-series-8": "#029e3d",
};

/** What a style theme sets. */
export const STYLE_VARIABLES: Readonly<Record<string, Default>> = {
  "--cuttle-radius-control": "4px",
  "--cuttle-radius-container": "8px",
  "--cuttle-border-width": "1px",
  "--cuttle-font-family": "system-ui, sans-serif",
  "--cuttle-font-size-sm": "0.8125rem",
  "--cuttle-font-size-md": "0.875rem",
  "--cuttle-font-size-lg": "1rem",
  "--cuttle-font-weight-strong": "500",
  "--cuttle-space-1": "4px",
  "--cuttle-space-2": "8px",
  "--cuttle-space-3": "12px",
  "--cuttle-space-4": "16px",
  "--cuttle-space-5": "24px",
  "--cuttle-space-6": "32px",
  "--cuttle-shadow-1": "none",
  "--cuttle-shadow-2": "none",
  "--cuttle-shadow-3": "none",
  "--cuttle-shadow-4": "none",
  "--cuttle-duration-fast": "150ms",
  "--cuttle-duration-normal": "250ms",
  "--cuttle-easing": "ease",
  "--cuttle-focus-width": "2px",
  "--cuttle-focus-offset": "2px",
};

/** The declarations of all defaults that do not have to be calculated. */
export const defaultDeclarations = (): string =>
  Object.entries({ ...COLOR_VARIABLES, ...STYLE_VARIABLES })
    .filter(([, value]) => value !== null)
    .map(([name, value]) => `${name}: ${value};`)
    .join("\n");
