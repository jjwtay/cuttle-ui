/** Whether the eight colors for series can be told apart, also with a color blindness. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { COLOR_VARIABLES, INTENTS } from "../src/internal/variables.js";
import { colorTheme } from "../src/theme.js";
import type { ColorTheme } from "../src/theme.js";
import { THEMES } from "./themes.js";

type Triple = readonly [number, number, number];

const linear = (hex: string): Triple => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const part = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return [r, g, b];
};
const contrast = (one: string, other: string): number => {
  const [low = 0, high = 0] = [one, other]
    .map((hex) => linear(hex))
    .map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b)
    .toSorted((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};
const times = (rows: readonly Triple[], [r, g, b]: Triple): Triple => {
  const [x = 0, y = 0, z = 0] = rows.map(([a, c, d]) => a * r + c * g + d * b);
  return [x, y, z];
};
/** How somebody sees them who does not see red or green. From Machado and others, 2009. */
const EYES: Readonly<Record<string, readonly Triple[]>> = {
  "no red": [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  "no green": [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
};
/** In OKLab, where a distance is about as large as the difference looks. */
const lab = (color: Triple): Triple => {
  const [l, m, s] = times(
    [
      [0.4122214708, 0.5363325363, 0.0514459929],
      [0.2119034982, 0.6806995451, 0.1073969566],
      [0.0883024619, 0.2817188376, 0.6299787005],
    ],
    color,
  ).map((value) => Math.cbrt(Math.max(0, value))) as [number, number, number];
  return times(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    [l, m, s],
  );
};
const difference = (one: string, other: string, eyes?: readonly Triple[]): number => {
  const [a, b] = [one, other].map((hex) => {
    const color = linear(hex);
    return lab(eyes ? times(eyes, color) : color);
  }) as [Triple, Triple];
  return 100 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};

const read = (css: string, name: string): string =>
  new RegExp(`--cuttle-color-${name}: (#[0-9a-f]{6});`).exec(css)?.[1] ?? "";
const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const seriesIn = (css: string): readonly string[] =>
  NUMBERS.map((number) => read(css, `series-${number}`));

/** What is wrong with a set of colors, in words. */
const problemsOf = (series: readonly string[], surfaces: readonly string[]): readonly string[] => {
  const found = series.flatMap((color, at) =>
    surfaces
      .filter((surface) => contrast(color, surface) < 3)
      .map((surface) => `${at + 1} has too little contrast with ${surface}`),
  );
  for (const [at, one] of series.entries()) {
    for (const [other, two] of series.entries()) {
      if (other <= at) continue;
      const names = `${at + 1} and ${other + 1}`;
      // Beside each other in a stack, or both in a small chart.
      const isClose = other === at + 1 || other < 3;
      if (difference(one, two) < (isClose ? 15 : 10)) found.push(`${names} look alike`);
      if (!isClose) continue;
      for (const [name, eyes] of Object.entries(EYES))
        if (difference(one, two, eyes) < 8) found.push(`${names} look alike with ${name}`);
    }
  }
  return found;
};

describe.each(THEMES)("the colors of series in $name", (theme) => {
  it.each(Object.keys(theme.colors))("can be told apart in %s", (color) => {
    const css = theme.colors[color] ?? "";
    expect(seriesIn(css)).not.toContain("");
    expect(problemsOf(seriesIn(css), [read(css, "surface")])).toEqual([]);
  });
});

describe("the colors of series in the library", () => {
  const defaults = NUMBERS.map(
    (number) => COLOR_VARIABLES[`--cuttle-color-series-${number}`] ?? "",
  );
  it("work on a light and on a dark surface, for a color theme without its own", () => {
    expect(problemsOf(defaults, ["#ffffff", "#171717"])).toEqual([]);
  });

  it("can be left out of a color theme, or are eight", () => {
    expectTypeOf<ColorTheme["series"]>().toEqualTypeOf<
      readonly [string, string, string, string, string, string, string, string] | undefined
    >();
    const color = { color: "#000000", on: "#ffffff", shift: "white" };
    const intents = Object.fromEntries(INTENTS.map((intent) => [intent, color]));
    const without = { intents, scheme: "light" } as unknown as ColorTheme;
    expect(colorTheme(without)).not.toContain("series");
    const series = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
    expect(colorTheme({ ...without, series })).toContain("--cuttle-color-series-8: h;");
  });
});
