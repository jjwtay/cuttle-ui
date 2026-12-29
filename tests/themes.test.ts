import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";

import { describe, expect, expectTypeOf, it } from "vitest";

import { COMPONENT_NAMES } from "../src/internal/theme-registry.js";
import { COLOR_VARIABLES, STYLE_VARIABLES } from "../src/internal/variables.js";
import type { StyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { THEMES } from "./themes.js";

const declared = (css: string): string[] =>
  [...css.matchAll(/(--cuttle-[\w-]+)\s*:/g)].map((match) => match[1] ?? "").toSorted();

describe.each(THEMES)("the theme $name", (theme) => {
  it("lets a page change everything, so it is never `!important`", () => {
    // Someone who wants less motion gets it from every theme.
    const css = Object.values(theme.components).join("\n");
    const rules = css.split("\n").filter((line) => !/animation: none|transition: none/.test(line));
    expect(rules.filter((line) => line.includes("!important"))).toEqual([]);
  });

  it("sets every style variable, and no other", () => {
    expect(declared(theme.variables + theme.derived)).toEqual(
      Object.keys(STYLE_VARIABLES).toSorted(),
    );
  });

  it.each(Object.keys(theme.colors))("sets every color variable in %s, and no other", (color) => {
    expect(declared(theme.colors[color] ?? "")).toEqual(Object.keys(COLOR_VARIABLES).toSorted());
    expect(theme.colors[color]).toMatch(/color-scheme:\s*(light|dark)/);
  });

  it("has no literal colors outside its color themes", () => {
    const css = theme.variables + theme.derived + Object.values(theme.components).join("");
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i);
  });

  it("styles every component", () => {
    expect(Object.keys(theme.components).toSorted()).toEqual(COMPONENT_NAMES.toSorted());
  });

  it("says which version it looks like", () => {
    expect(theme.target).not.toBe("");
  });
});

it("lets a theme have more color themes than light and dark", () => {
  expectTypeOf(material2).toExtend<StyleTheme>();
  expectTypeOf<StyleTheme["colors"]>().toExtend<Readonly<Record<string, string>>>();
});

it("lists every module that registers a tag as an entry point and a side effect", () => {
  const manifest = JSON.parse(readFileSync("package.json", "utf8")) as {
    sideEffects: string[];
    exports: Record<string, unknown>;
  };
  const names = globSync("src/*.ts")
    .filter((file) => readFileSync(file, "utf8").includes("register("))
    .map((file) => basename(file, ".ts"));
  expect(names.length).toBeGreaterThan(10);
  expect(manifest.sideEffects.toSorted()).toEqual(
    names.flatMap((name) => [`./dist/${name}.js`, `./src/${name}.ts`]).toSorted(),
  );
  for (const name of names) expect(Object.keys(manifest.exports)).toContain(`./${name}.js`);
});
