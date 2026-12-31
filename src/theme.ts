/** Sets the style theme of the page, and has the types for making one. */
export { getStyleTheme, setStyleTheme } from "./internal/theme-registry.js";
export type {
  ComponentName,
  StyleTheme,
  ThemeBehavior,
  ThemeBehaviorContext,
} from "./internal/theme-registry.js";
export { colorTheme } from "./internal/color-theme.js";
export type { ColorTheme, IntentColors, SeriesColors } from "./internal/color-theme.js";
export type { Intent } from "./internal/variables.js";
