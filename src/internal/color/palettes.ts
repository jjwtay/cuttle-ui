/** The ready colors of the designs that have some. */
import { hexOf, readHex, rgbOf } from "./colors.js";
import type { Color } from "./colors.js";
import { evenColor } from "./even-colors.js";
import type { ColorLabels, ColorNames } from "./labels.js";

/** One color to press. */
export interface Tile {
  /** Its code. */
  readonly value: string;
  /** What a screen reader and the mouse say. */
  readonly name: string;
  /** What is written on it. */
  readonly text?: string;
}
/** A color with its shades, from light to dark. */
export interface Family {
  readonly name: keyof ColorNames;
  readonly shades: readonly { readonly step: number; readonly value: string }[];
}

/** Its hue, and how much lighter its middle is. Yellow is only yellow when it is light. */
const FAMILIES: readonly (readonly [keyof ColorNames, number, number])[] = [
  ["red", 25, 0],
  ["orange", 50, 0.06],
  ["amber", 80, 0.14],
  ["lime", 125, 0.12],
  ["green", 150, 0.04],
  ["teal", 185, 0.04],
  ["cyan", 220, 0.05],
  ["blue", 257, 0],
  ["indigo", 277, -0.03],
  ["violet", 300, -0.02],
  ["pink", 355, 0.02],
  ["gray", 260, 0],
];
/** The name of a shade, how light it is, and how strong. */
const STEPS: readonly (readonly [number, number, number])[] = [
  [50, 0.97, 0.015],
  [100, 0.94, 0.035],
  [200, 0.88, 0.07],
  [300, 0.81, 0.12],
  [400, 0.72, 0.17],
  [500, 0.63, 0.21],
  [600, 0.55, 0.2],
  [700, 0.47, 0.17],
  [800, 0.39, 0.14],
  [900, 0.3, 0.1],
];
/** The shade that a family is known by. */
export const MIDDLE = 5;

/** The families. */
export const SHADES: readonly Family[] = FAMILIES.map(([name, hue, lift]) => ({
  name,
  shades: STEPS.map(([step, light, strength], index) => ({
    step,
    value: evenColor(
      light + lift * Math.max(0, 1 - Math.abs(index - MIDDLE) / 4),
      name === "gray" ? 0.012 : strength,
      hue,
    ),
  })),
}));
const GRAYS = SHADES.at(-1) as Family;
/** The family with a color that is nearest to this one. */
export const familyNear = (color: Color): Family => {
  // Almost no hue, also when it is black or white.
  if (color.s * color.v < 0.06) return GRAYS;
  const [red, green, blue] = rgbOf(color);
  const distances = SHADES.map(({ shades }) =>
    Math.min(
      ...shades.map(({ value }) => {
        const [r, g, b] = rgbOf(readHex(value) ?? color);
        return Math.hypot(r - red, g - green, b - blue);
      }),
    ),
  );
  return SHADES[distances.indexOf(Math.min(...distances))] as Family;
};

const grays = (count: number, { white, gray, black }: ColorNames): readonly Tile[] =>
  Array.from({ length: count }, (_, index) => ({
    name: index === 0 ? white : index === count - 1 ? black : `${gray} ${index}`,
    value: hexOf({ h: 0, s: 0, v: 1 - index / (count - 1), a: 1 }),
  }));

/** How many ready colors are beside each other. */
export const SWATCHES_ACROSS = 8;
const FEW: readonly (keyof ColorNames)[] = [
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "blue",
  "violet",
  "pink",
];
/** A few: light, usual and dark ones, and grays. */
export const swatchTiles = (labels: ColorLabels): readonly Tile[] => {
  const row = (at: number, pattern: string): readonly Tile[] =>
    FEW.flatMap((name) => {
      const value = SHADES.find((family) => family.name === name)?.shades[at]?.value;
      return value ? [{ value, name: pattern.replace("{color}", labels[name]) }] : [];
    });
  return [
    ...row(2, labels.light),
    ...row(MIDDLE, "{color}"),
    ...row(7, labels.dark),
    ...grays(SWATCHES_ACROSS, labels),
  ];
};

/** The columns of the grid, which are as far from each other as twelve hues can be. */
const COLUMNS: readonly (keyof ColorNames)[] = [
  "sky",
  "blue",
  "violet",
  "purple",
  "pink",
  "red",
  "orange",
  "amber",
  "lime",
  "green",
  "teal",
  "cyan",
];
/** How many of the many colors are beside each other. */
export const GRID_ACROSS: number = COLUMNS.length;
const ROWS = [0.32, 0.4, 0.48, 0.56, 0.64, 0.72, 0.8, 0.87, 0.93];
const GRID: readonly (readonly string[])[] = ROWS.map((light) =>
  COLUMNS.map((_, column) =>
    evenColor(light, 0.23 - Math.abs(light - 0.6) * 0.42, 230 + column * 30),
  ),
);
/** Many: grays, and every hue from dark to light. */
export const gridTiles = (labels: ColorLabels): readonly Tile[] => [
  ...grays(GRID_ACROSS, labels),
  ...GRID.flatMap((row, index) =>
    row.map((value, column) => ({
      value,
      name: `${labels[COLUMNS[column] ?? "gray"]} ${(ROWS.length - index) * 100}`,
    })),
  ),
];
