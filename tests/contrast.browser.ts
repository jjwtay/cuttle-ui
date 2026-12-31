import { afterEach, describe, expect, it } from "vitest";

import { INTENTS } from "../src/internal/variables.js";
import { setStyleTheme } from "../src/theme.js";
import { THEMES } from "./themes.js";

type Color = readonly [number, number, number, number];

const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });

/** What a browser makes of the color in a variable, drawn on top of `under`. */
const read = (host: HTMLElement, name: string, under?: string): Color => {
  if (!canvas) throw new Error("There is no canvas");
  const probe = host.appendChild(document.createElement("i"));
  canvas.clearRect(0, 0, 1, 1);
  for (const layer of under ? [under, name] : [name]) {
    probe.style.color = `var(--cuttle-color-${layer})`;
    canvas.fillStyle = getComputedStyle(probe).color;
    canvas.fillRect(0, 0, 1, 1);
  }
  probe.remove();
  const [r = 0, g = 0, b = 0, a = 0] = canvas.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a];
};
const luminance = ([r, g, b]: Color): number => {
  const [x = 0, y = 0, z = 0] = [r, g, b].map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
};
const contrast = (one: Color, other: Color): number => {
  const [low = 0, high = 0] = [luminance(one), luminance(other)].toSorted((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};

const PAIRS: readonly (readonly [front: string, back: string, atLeast: number])[] = [
  ["focus", "surface", 3],
  ["border-control", "surface", 3],
  ["on-surface", "surface", 4.5],
  ["on-surface", "surface-raised", 4.5],
  ["on-surface-muted", "surface", 4.5],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((number) => [`series-${number}`, "surface", 3] as const),
  ...INTENTS.flatMap(
    (intent) =>
      [
        [`on-${intent}`, intent, 4.5],
        [`on-${intent}`, `${intent}-hover`, 4.5],
        [`on-${intent}-soft`, `${intent}-soft`, 4.5],
        [`${intent}-text`, "surface", 4.5],
      ] as const,
  ),
];

afterEach(() => {
  document.body.innerHTML = "";
});

describe.each(THEMES)("the contrast in $name", (theme) => {
  it.each(Object.keys(theme.colors))("is enough everywhere in %s", (color) => {
    setStyleTheme(theme);
    document.body.innerHTML = `<div data-cuttle-color="${color}"></div>`;
    const host = document.body.firstElementChild as HTMLElement;
    const low = PAIRS.map(([front, back, atLeast]) => {
      const ratio = contrast(read(host, front, back), read(host, back));
      return ratio < atLeast ? `${front} on ${back}: ${ratio.toFixed(2)} < ${atLeast}` : "";
    }).filter(Boolean);
    expect(low).toEqual([]);
  });
});
