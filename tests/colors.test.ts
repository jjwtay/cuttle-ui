/** The calculations, the ready colors and the keys of the color picker, without a browser. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { contrastOf, fromRgb, hexOf, inkOn, readHex, rgbOf } from "../src/internal/color/colors.js";
import type { Color } from "../src/internal/color/colors.js";
import { shownView } from "../src/internal/color/color-view.js";
import { LABELS } from "../src/internal/color/labels.js";
import { familyNear, gridTiles, SHADES, swatchTiles } from "../src/internal/color/palettes.js";
import { swatchesFrom } from "../src/internal/color/swatches.js";
import { tileAfter } from "../src/internal/color/tile-keys.js";
import type { ColorLabels, ColorSwatch, ColorView, CuttleColorPanel } from "../src/color-panel.js";
import type { CuttleColorPicker } from "../src/color-picker.js";

const read = (text: string, last?: Color): Color => {
  const color = readHex(text, last);
  if (!color) throw new Error(`${text} is not a color`);
  return color;
};

describe("a color", () => {
  it.each(["#000000", "#ffffff", "#2885fd", "#ff8800", "#01ac9f", "#7f7f7f", "#ff000080"])(
    "stays the same when it is read and written: %s",
    (hex) => expect(hexOf(read(hex))).toBe(hex),
  );
  it.each([
    ["#F80", "#ff8800"],
    ["f80", "#ff8800"],
    ["  2885FD ", "#2885fd"],
    ["#f808", "#ff880088"],
    ["#2885fdff", "#2885fd"],
  ])("can be written in another way: %s", (text, hex) => expect(hexOf(read(text))).toBe(hex));
  it.each(["", "#", "#12", "#12345", "#1234567", "nonsense", "#gggggg"])(
    "is not every text: %s",
    (text) => expect(readHex(text)).toBeUndefined(),
  );
  it("has a hue, a saturation and a brightness", () => {
    expect(read("#00ff00")).toEqual({ h: 120, s: 1, v: 1, a: 1 });
    expect(read("#800000")).toMatchObject({ h: 0, s: 1, v: 128 / 255 });
  });
  it("keeps the hue that it had when it becomes gray, and the saturation when it becomes black", () => {
    const blue = read("#0000ff");
    expect(read("#808080", blue)).toMatchObject({ h: 240, s: 0 });
    expect(read("#000000", blue)).toMatchObject({ h: 240, s: 1, v: 0 });
  });
  it("has the same red at both ends of the hues", () => {
    expect(rgbOf({ h: 360, s: 1, v: 1, a: 1 })).toEqual([255, 0, 0]);
    expect(rgbOf({ h: 0, s: 1, v: 1, a: 1 })).toEqual([255, 0, 0]);
  });
  it("is made of red, green and blue", () => {
    expect(hexOf(fromRgb([40, 133, 253], 0.5))).toBe("#2885fd80");
  });
});

describe("what is written on a color", () => {
  const every = SHADES.flatMap(({ shades }) => shades.map(({ value }) => value));
  it("can be read on each shade", () => {
    for (const value of every) {
      const ink = inkOn(read(value), 4.5);
      expect(contrastOf(read(ink), read(value)), value).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("is white for a sign where that can be seen, because it looks better", () => {
    expect(inkOn(read("#2885fd"), 3)).toBe("#ffffff");
    expect(inkOn(read("#2885fd"), 4.5)).toBe("#000000");
  });
});

describe("the ready colors", () => {
  it("are codes that a form can have", () => {
    for (const { value } of [...swatchTiles(LABELS), ...gridTiles(LABELS)])
      expect(value).toMatch(/^#[\da-f]{6}$/);
  });
  it("have a name of their own each", () => {
    for (const tiles of [swatchTiles(LABELS), gridTiles(LABELS)])
      expect(new Set(tiles.map(({ name }) => name)).size).toBe(tiles.length);
  });
  it("fill whole rows", () => {
    expect(swatchTiles(LABELS)).toHaveLength(32);
    expect(gridTiles(LABELS)).toHaveLength(120);
  });
  it("have names in the language of the page", () => {
    const names = swatchTiles({ ...LABELS, blue: "Blå", light: "Lys {color}" }).map(
      ({ name }) => name,
    );
    expect(names).toEqual(expect.arrayContaining(["Blå", "Lys Blå", "White", "Black"]));
  });
  it("get darker with each shade", () => {
    for (const { shades } of SHADES) {
      const light = shades.map(({ value }) => contrastOf(read(value), read("#000000")));
      expect(light).toEqual(light.toSorted((a, b) => b - a));
    }
  });
  it.each([
    ["#2f6fde", "blue"],
    ["#ff0000", "red"],
    ["#7f8084", "gray"],
    ["#000000", "gray"],
  ])("know which family %s is near", (value, name) => {
    expect(familyNear(read(value)).name).toBe(name);
  });
});

describe("the colors of a page", () => {
  it("can be a text, as in an attribute", () => {
    expect(swatchesFrom("#f00 rebeccapurple, rgb(1, 2, 3) hsl(120deg 50% 50%)")).toEqual([
      { value: "#f00" },
      { value: "rebeccapurple" },
      { value: "rgb(1, 2, 3)" },
      { value: "hsl(120deg 50% 50%)" },
    ]);
    expect(swatchesFrom("")).toEqual([]);
  });
  it("can be a list, also with names", () => {
    expect(swatchesFrom(["#f00", { value: "#00f", label: "Ours" }])).toEqual([
      { value: "#f00" },
      { value: "#00f", label: "Ours" },
    ]);
  });
});

/** One of twenty colors, in rows of eight. */
const at = (current: number, rtl = false): Parameters<typeof tileAfter>[1] => ({
  current,
  count: 20,
  across: 8,
  rtl,
});

describe("a key over the colors", () => {
  it.each([
    ["ArrowRight", 0, 1],
    ["ArrowRight", 7, 8],
    ["ArrowLeft", 8, 7],
    ["ArrowDown", 1, 9],
    ["ArrowUp", 9, 1],
    ["Home", 9, 0],
    ["End", 1, 19],
  ])("%s goes from %i to %i", (key, from, to) => expect(tileAfter(key, at(from))).toBe(to));
  it.each([
    ["ArrowLeft", 0],
    ["ArrowUp", 7],
    ["ArrowRight", 19],
    ["ArrowDown", 12],
    ["a", 3],
  ])("%s goes nowhere from %i", (key, from) => expect(tileAfter(key, at(from))).toBeUndefined());
  it("follows the direction of the language", () => {
    expect(tileAfter("ArrowLeft", at(3, true))).toBe(4);
    expect(tileAfter("ArrowRight", at(3, true))).toBe(2);
  });
});

it("shows the area when the page asks for nothing that exists", () => {
  expect(shownView("wheel")).toBe("wheel");
  expect(shownView("")).toBe("area");
  expect(shownView("nonsense")).toBe("area");
});

it("has the same types in the panel and in the field", () => {
  expectTypeOf<ColorView>().toEqualTypeOf<
    "area" | "grid" | "shades" | "sliders" | "swatches" | "wheel"
  >();
  for (const _ of ["type"]) {
    expectTypeOf<CuttleColorPanel["colorView"]>().toEqualTypeOf<ColorView>();
    expectTypeOf<CuttleColorPicker["colorView"]>().toEqualTypeOf<ColorView>();
    expectTypeOf<CuttleColorPicker["swatches"]>().toEqualTypeOf<
      string | readonly (string | ColorSwatch)[]
    >();
    expectTypeOf<CuttleColorPicker["labels"]>().toEqualTypeOf<Partial<ColorLabels>>();
  }
});
