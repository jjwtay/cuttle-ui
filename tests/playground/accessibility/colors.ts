/** Measures the colors that somebody sees. */

import type { Locator } from "playwright";

/** The colors of a button as they are now, as `red green blue`. */
export const colorsOf = (button: Locator): Promise<readonly [fill: string, text: string]> =>
  button.evaluate((element) => {
    // Drawn on the page, so that what can be seen through is included.
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("No canvas");
    const style = getComputedStyle(element);
    const draw = (...colors: readonly string[]): string => {
      for (const color of colors) {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
      }
      return context.getImageData(0, 0, 1, 1).data.slice(0, 3).join(" ");
    };
    const page = getComputedStyle(document.body).backgroundColor;
    return [
      draw(page, style.backgroundColor),
      draw(page, style.backgroundColor, style.color),
    ] as const;
  });

const channels = (color: string): number[] => color.split(" ").map(Number);

/** How light a color is, from 0 to 1. */
const light = (color: string): number => {
  const [red = 0, green = 0, blue = 0] = channels(color).map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrast = (a: string, b: string): number => {
  const [low = 0, high = 0] = [light(a), light(b)].toSorted((one, other) => one - other);
  return (high + 0.05) / (low + 0.05);
};

/** How far two colors are from each other, from 0 to 441. */
export const distance = (a: string, b: string): number => {
  const other = channels(b);
  return Math.hypot(...channels(a).map((value, index) => value - (other[index] ?? 0)));
};
