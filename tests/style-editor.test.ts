/** How the theme editor of the playground makes a style theme out of one of ours. */
import { describe, expect, it } from "vitest";

import { STYLE_VARIABLES } from "../src/internal/variables.js";
import type { StyleTheme } from "../src/theme.js";
import { THEMES } from "./themes.js";

interface Style {
  readonly base: string;
  readonly values: Readonly<Record<string, string>>;
  readonly shadow: number;
}
type Read = { readonly problem: string } | { readonly name: string; readonly theme: Style };
interface Editor {
  readonly CONTROLS: Readonly<Record<string, unknown>>;
  readonly buildStyle: (style: Style, theme: StyleTheme) => StyleTheme;
  readonly checkStyle: (value: unknown) => Read;
  readonly readStyle: (theme: StyleTheme) => Readonly<Record<string, string>>;
  readonly scaleShadows: (derived: string, percent: number) => string;
  readonly styleJsonOf: (name: string, style: Style) => string;
  readonly styleModuleOf: (name: string, style: Style, theme: StyleTheme) => string;
  readonly usedBy: (theme: StyleTheme, name: string) => readonly string[];
}
const path: string = "../demo/playground/editor/styles.js";
const editor = (await import(path)) as Editor;
const { buildStyle, checkStyle, CONTROLS, readStyle, scaleShadows } = editor;
const { styleJsonOf, styleModuleOf, usedBy } = editor;

const themeOf = (name: string): StyleTheme => {
  const theme = THEMES.find((one) => one.name === name);
  if (!theme) throw new Error(`There is no ${name}`);
  return theme;
};
const ROUND: Style = {
  base: "bootstrap",
  values: { "radius-control": "20px", "font-family": '"Comic Neue", cursive' },
  shadow: 200,
};
/** The last declaration wins, as in a browser. */
const valueIn = (css: string, name: string): string | undefined =>
  [...css.matchAll(new RegExp(`--cuttle-${name}:\\s*([^;]+);`, "g"))].at(-1)?.[1];
const problemOf = (value: unknown): string => {
  const read = checkStyle(value);
  return "problem" in read ? read.problem : "";
};
const file = (more: object): unknown => ({
  ...(JSON.parse(styleJsonOf("round", ROUND)) as object),
  ...more,
});

describe("a style theme from one of ours", () => {
  it.each(THEMES)("has a control for what $name uses, and for nothing else", (theme) => {
    const values = readStyle(theme);
    for (const name of Object.keys(CONTROLS)) {
      expect(Object.keys(STYLE_VARIABLES)).toContain(`--cuttle-${name}`);
      expect(values[name], name).toBeTruthy();
    }
    expect(usedBy(theme, "space-2").length).toBeGreaterThan(0);
    expect(usedBy(theme, "nothing")).toEqual([]);
    expect(usedBy(theme, "font-family").length).toBeGreaterThan(0);
  });

  it("changes what was changed, and keeps the rest", () => {
    const base = themeOf("bootstrap");
    const made = buildStyle(ROUND, base);
    expect(valueIn(made.variables, "radius-control")).toBe("20px");
    expect(valueIn(made.variables, "font-family")).toBe('"Comic Neue", cursive');
    expect(valueIn(made.variables, "radius-container")).toBe(
      valueIn(base.variables, "radius-container"),
    );
    expect([made.components, made.colors]).toEqual([base.components, base.colors]);
  });

  it.each(THEMES)("makes the shadows of $name stronger, weaker or none", ({ derived }) => {
    expect(scaleShadows(derived, 100)).toBe(derived);
    expect(scaleShadows(derived, 200)).not.toBe(derived);
    // A browser drops a color with more than 100%.
    const parts = [...scaleShadows(derived, 1000).matchAll(/([\d.]+)%/g)].map(([, part]) =>
      Number(part),
    );
    expect(Math.max(0, ...parts)).toBeLessThanOrEqual(100);
    const none = [...scaleShadows(derived, 0).matchAll(/([\d.]+)%/g)].map(([, part]) => part);
    expect(new Set(none)).toEqual(new Set(["0"]));
  });
});

describe("a file of a style theme", () => {
  it("gives back what was downloaded", () => {
    expect(checkStyle(JSON.parse(styleJsonOf("Round One", ROUND)))).toEqual({
      name: "round-one",
      theme: ROUND,
    });
  });

  it.each([
    [{ type: "cuttle-color-theme" }, "tab Colors"],
    [{ type: "x" }, "not a style theme"],
    [{ version: 2 }, "newer version"],
    [{ base: "tailwind-9" }, "theme that it is based on"],
    [{ shadow: -1 }, "Shadows"],
    [{ shadow: "100" }, "Shadows"],
    [{ values: { "radius-control": "9999px" } }, "Corners of controls"],
    [{ values: { "radius-control": "4px; } * { color: red" } }, "Corners of controls"],
    [{ values: { "focus-width": "0px" } }, "Focus ring"],
    [{ values: { "space-2": "1px" } }, "Space 2"],
    [{ values: { "font-family": "x; color: red" } }, "Font"],
    [{ values: { "font-family": '"open' } }, "Font"],
    [{ values: { "font-family": "url(https://example.com/x)" } }, "Font"],
    [{ values: { "font-family": 7 } }, "Font"],
  ])("says what is wrong with %j", (more, problem) => {
    expect(problemOf(file(more))).toContain(problem);
  });

  it("leaves out what it does not know", () => {
    const read = checkStyle(file({ values: { ...ROUND.values, "x:y;": "1" }, components: {} }));
    expect(read).toEqual({ name: "round", theme: ROUND });
  });

  it("is a module that builds on the theme in the package", async () => {
    const code = styleModuleOf("round-one", ROUND, themeOf("bootstrap"));
    expect(code).toContain('import { bootstrap } from "cuttle-ui/themes/bootstrap.js";');
    expect(code).toContain("export const roundOneTheme = {");
    // Without a package around it, so with the theme written into it.
    const alone = code.replace(
      /^import .*$/m,
      () => `const bootstrap = ${JSON.stringify(themeOf("bootstrap"))};`,
    );
    const { roundOneTheme: made } = (await import(
      /* @vite-ignore */ `data:text/javascript,${encodeURIComponent(alone)}`
    )) as Readonly<Record<string, StyleTheme>>;
    expect({ ...made, name: "" }).toEqual({
      ...buildStyle(ROUND, themeOf("bootstrap")),
      name: "",
    });
  });
});
