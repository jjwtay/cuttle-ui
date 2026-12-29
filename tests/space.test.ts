/** The spacing of the themes follows the variables, and is the original one by default. */
import { describe, expect, it } from "vitest";

import { space } from "../src/internal/css.js";
import { STYLE_VARIABLES } from "../src/internal/variables.js";
import { THEMES } from "./themes.js";

/** The value of an expression, with every step of the spacing times `scale`. */
const pixels = (css: string, scale = 1): number =>
  [...css.replace(/^calc\((.*)\)$/, "$1").matchAll(/(^|[+-] )(?:var\((--[\w-]+)\)|(\d+)px)/g)]
    .map(([, sign, name, fixed]) => {
      const size = name ? Number.parseFloat(STYLE_VARIABLES[name] ?? "") * scale : Number(fixed);
      return sign?.startsWith("-") ? -size : size;
    })
    .reduce((sum, one) => sum + one, 0);
const SIZES = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 21, 23, 24, 28, 31, 32, 40];

describe("a size that follows the spacing", () => {
  it.each(SIZES)("is %ipx by default, and grows and shrinks", (size) => {
    expect(pixels(space(size))).toBe(size);
    expect(pixels(space(size), 1.5)).toBeGreaterThan(size);
    expect(pixels(space(size), 0.75)).toBeLessThan(size);
  });

  it("is one variable where it can be", () => {
    expect(space(16)).toBe("var(--cuttle-space-4)");
    expect(space(15)).toBe("calc(var(--cuttle-space-4) - 1px)");
    expect(space(-8)).toBe("calc(-1 * var(--cuttle-space-2))");
    expect(space(-23)).toBe("calc(-1 * (var(--cuttle-space-5) - 1px))");
  });

  it("says when a size is too small or too large to follow", () => {
    expect(() => space(3)).toThrow("3");
    expect(() => space(100)).toThrow("100");
  });
});

it.each(THEMES)("$name has the same steps, and uses them", ({ variables, components }) => {
  const css = Object.values(components).join("");
  expect(css).not.toContain("${");
  for (const step of [1, 2, 3, 4, 5]) {
    const name = `--cuttle-space-${step}`;
    expect(variables).toContain(`${name}: ${STYLE_VARIABLES[name]};`);
    expect(css).toContain(`var(${name})`);
  }
});
