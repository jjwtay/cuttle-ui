/** Writes the declarations of a color theme, so that TypeScript finds what is missing. */
import { INTENTS } from "./variables.js";
import type { Intent } from "./variables.js";

/** The colors of one intent. */
export interface IntentColors {
  /** The color itself. */
  readonly color: string;
  /** Text and icons on top of it. */
  readonly on: string;
  /**
   * The color of a solid control under the pointer, for styles whose original picks it by hand.
   * Others calculate it. Default: `color`.
   */
  readonly hover?: string;
  /** The direction that keeps `on` readable when the color is pushed further. */
  readonly shift: "black" | "white";
  /** A quiet background version. */
  readonly soft: string;
  /** Text and icons on top of `soft`. */
  readonly onSoft: string;
  /** The color as text on a surface. */
  readonly text: string;
}

/** The colors of the series in a chart, in their order. */
export type SeriesColors = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

/** Everything that a color theme sets. */
export interface ColorTheme {
  /** Whether the browser draws its own parts, such as scrollbars, light or dark. */
  readonly scheme: "light" | "dark";
  readonly intents: Readonly<Record<Intent, IntentColors>>;
  readonly surface: string;
  readonly surfaceRaised: string;
  /** Has to be opaque: styles make transparent versions of it. */
  readonly onSurface: string;
  readonly onSurfaceMuted: string;
  /** Dividers and decorative borders. */
  readonly border: string;
  /** Borders of form fields. Has a contrast of at least 3:1 with `surface`. */
  readonly borderControl: string;
  /** Focus indicators. Has a contrast of at least 3:1 with `surface`. */
  readonly focus: string;
  readonly shadow: string;
  /** Behind a dialog, with its opacity. */
  readonly scrim: string;
  /** How much stronger faint tints are than in a light theme: 1 in light themes, 2 in dark ones. */
  readonly tintScale: number;
  readonly hoverToward: "black" | "white";
  /** `transparent` when fields have no fill of their own. */
  readonly fieldFill: string;
  /**
   * Eight colors for the series in a chart. Each has a contrast of at least 3:1 with `surface`, and
   * neighbors also look different to somebody with a color blindness. Default: those of the library.
   */
  readonly series?: SeriesColors;
}

/** The declarations of a color theme, for `colors` of a style theme. */
export const colorTheme = (theme: ColorTheme): string => {
  const intents = INTENTS.flatMap((intent) => {
    const { color, on, hover = color, shift, soft, onSoft, text } = theme.intents[intent];
    return [
      [intent, color],
      [`on-${intent}`, on],
      [`${intent}-hover`, hover],
      [`${intent}-shift`, shift],
      [`${intent}-soft`, soft],
      [`on-${intent}-soft`, onSoft],
      [`${intent}-text`, text],
    ];
  });
  const others = [
    ["surface", theme.surface],
    ["surface-raised", theme.surfaceRaised],
    ["on-surface", theme.onSurface],
    ["on-surface-muted", theme.onSurfaceMuted],
    ["border", theme.border],
    ["border-control", theme.borderControl],
    ["focus", theme.focus],
    ["shadow", theme.shadow],
    ["scrim", theme.scrim],
    ["tint-scale", String(theme.tintScale)],
    ["hover-toward", theme.hoverToward],
    ["field-fill", theme.fieldFill],
    ...(theme.series ?? []).map((color, at) => [`series-${at + 1}`, color]),
  ];
  return [
    `color-scheme: ${theme.scheme};`,
    ...[...intents, ...others].map(([name, value]) => `--cuttle-color-${name}: ${value};`),
  ].join("\n");
};
