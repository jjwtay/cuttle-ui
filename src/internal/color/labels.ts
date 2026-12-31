/** The texts of the color panel, and the names of its colors. */

/** The names of colors. Each family has several shades. */
export interface ColorNames {
  readonly red: string;
  readonly orange: string;
  readonly amber: string;
  readonly lime: string;
  readonly green: string;
  readonly teal: string;
  readonly cyan: string;
  readonly sky: string;
  readonly blue: string;
  readonly indigo: string;
  readonly violet: string;
  readonly purple: string;
  readonly pink: string;
  readonly gray: string;
  readonly white: string;
  readonly black: string;
}
/** All of them can be given in another language. Most are for a screen reader. */
export interface ColorLabels extends ColorNames {
  readonly hue: string;
  readonly saturation: string;
  readonly brightness: string;
  readonly opacity: string;
  /** The field with the code. */
  readonly code: string;
  /** The button to take a color from the screen, which only some browsers have. */
  readonly dropper: string;
  /** Ready colors, and families of them. */
  readonly colors: string;
  /** The shades of a family. */
  readonly shades: string;
  /** The name of a lighter one, with `{color}` for the name of the family. */
  readonly light: string;
  /** The name of a darker one. */
  readonly dark: string;
}

/** In English. */
export const LABELS: ColorLabels = {
  hue: "Hue",
  saturation: "Saturation",
  brightness: "Brightness",
  opacity: "Opacity",
  code: "Code of the color",
  dropper: "Take a color from the screen",
  colors: "Colors",
  shades: "Shades",
  light: "Light {color}",
  dark: "Dark {color}",
  red: "Red",
  orange: "Orange",
  amber: "Amber",
  lime: "Lime",
  green: "Green",
  teal: "Teal",
  cyan: "Cyan",
  sky: "Sky",
  blue: "Blue",
  indigo: "Indigo",
  violet: "Violet",
  purple: "Purple",
  pink: "Pink",
  gray: "Gray",
  white: "White",
  black: "Black",
};
