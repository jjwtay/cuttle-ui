/** How the theme editor of the playground makes a color theme out of ten colors. */
import { describe, expect, it } from "vitest";

import { COLOR_VARIABLES, INTENTS } from "../src/internal/variables.js";

type Values = Readonly<Record<string, string>>;
interface Theme {
  readonly scheme: string;
  readonly values: Values;
}
interface Problem {
  readonly front: string;
  readonly back: string;
  readonly better: string;
}
interface Editor {
  readonly BASICS: readonly string[];
  readonly contrast: (one: string, other: string) => number;
  readonly makeTheme: (base: Theme, basics: Values, own?: Values) => Theme;
  readonly problemsOf: (values: Values) => readonly Problem[];
  readonly cssOf: (theme: Theme) => string;
  readonly jsonOf: (name: string, theme: Theme) => string;
  readonly moduleOf: (name: string, theme: Theme) => string;
  readonly nameOf: (text: string) => string;
}
const path: string = "../demo/playground/editor/colors.js";
const editor = (await import(path)) as Editor;
const { BASICS, contrast, cssOf, jsonOf, makeTheme, moduleOf, nameOf, problemsOf } = editor;

const LIGHT: Values = {
  primary: "#7c3aed",
  secondary: "#db2777",
  success: "#047857",
  warning: "#fbbf24",
  danger: "#dc2626",
  info: "#0274b3",
  neutral: "#e5e5e5",
  surface: "#ffffff",
  "on-surface": "#1e1b4b",
  border: "#ddd6fe",
};
const EMPTY: Theme = { scheme: "light", values: {} };
const base = makeTheme(EMPTY, LIGHT);

/** Always the same colors, so that a failure can be repeated. */
const colorsFrom = (seed: number): (() => string) => {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return `#${(state % 0x1000000).toString(16).padStart(6, "0")}`;
  };
};

const series = (values: Values): Values =>
  Object.fromEntries(Object.entries(values).filter(([name]) => name.startsWith("series-")));

describe("a color theme from ten colors", () => {
  it("sets every color variable", () => {
    expect(BASICS).toEqual(Object.keys(LIGHT));
    const names = [...cssOf(base).matchAll(/(--[\w-]+):/g)].map(([, name]) => name);
    expect(names.toSorted()).toEqual(Object.keys(COLOR_VARIABLES).toSorted());
    expect(cssOf(base)).toContain("color-scheme: light;");
  });

  it("can be read, whatever the colors are", () => {
    const next = colorsFrom(7);
    const unreadable: Values[] = [];
    for (let count = 0; count < 500; count += 1) {
      const basics = Object.fromEntries(BASICS.map((name) => [name, next()]));
      const surface = basics["surface"] ?? "";
      // The one pair that the reader chooses both sides of.
      basics["on-surface"] =
        contrast("#ffffff", surface) > contrast("#000000", surface) ? "#ffffff" : "#000000";
      if (problemsOf(makeTheme(base, basics).values).length > 0) unreadable.push(basics);
    }
    expect(unreadable).toEqual([]);
  });

  it("is dark when its surface is", () => {
    const { scheme, values } = makeTheme(base, { surface: "#0b1623", "on-surface": "#ffffff" });
    expect([scheme, values["tint-scale"], values["hover-toward"]]).toEqual(["dark", "2", "white"]);
  });

  it("only changes what follows from a changed color", () => {
    const { values } = makeTheme(base, { primary: "#0f766e" });
    const changed = Object.keys(values).filter((name) => values[name] !== base.values[name]);
    expect(changed).toContain("primary-soft");
    expect(changed.filter((name) => !name.includes("primary") && name !== "focus")).toEqual([]);
    expect(makeTheme(base, {})).toEqual(base);
  });

  it("keeps the colors of series, and only changes what cannot be seen on another surface", () => {
    expect(Object.keys(series(base.values))).toHaveLength(8);
    expect(series(makeTheme(base, { primary: "#0f766e" }).values)).toEqual(series(base.values));
    const pale = { ...base, values: { ...base.values, "series-2": "#7a2e00" } };
    const { values } = makeTheme(pale, { surface: "#101010", "on-surface": "#ffffff" });
    expect(values["series-2"]).not.toBe("#7a2e00");
    expect(contrast(values["series-2"] ?? "", "#101010")).toBeGreaterThanOrEqual(3);
  });

  it("keeps what is changed by hand, and says what cannot be read", () => {
    const { values } = makeTheme(base, { primary: "#0f766e" }, { "on-primary": "#0f766e" });
    expect(values["on-primary"]).toBe("#0f766e");
    const problems = problemsOf(values);
    expect(problems.map(({ front, back }) => `${front} on ${back}`)).toContain(
      "on-primary on primary",
    );
    const own = Object.fromEntries(problems.map(({ front, better }) => [front, better]));
    expect(problemsOf(makeTheme(base, { primary: "#0f766e" }, own).values)).toEqual([]);
  });

  it("offers one color that is enough on everything that it is on", () => {
    const own = Object.fromEntries(INTENTS.map((intent) => [`on-${intent}`, "#808080"]));
    const problems = problemsOf(makeTheme(base, {}, own).values);
    const better = Object.fromEntries(problems.map((one) => [one.front, one.better]));
    expect(problemsOf({ ...base.values, ...own, ...better })).toEqual([]);
  });
});

describe("a download", () => {
  it("has a name that works in CSS and in code", () => {
    expect(["Deep Ocean!", "  ", "2 blues", "Été"].map((text) => nameOf(text))).toEqual([
      "deep-ocean",
      "my-colors",
      "my-2-blues",
      "ete",
    ]);
  });

  it("is JSON with everything in it", () => {
    expect(JSON.parse(jsonOf("ocean", base))).toEqual({
      type: "cuttle-color-theme",
      version: 1,
      name: "ocean",
      scheme: "light",
      colors: base.values,
    });
  });

  it("is a module that an app can import", async () => {
    const code = moduleOf("deep-ocean", base);
    const module = (await import(
      /* @vite-ignore */ `data:text/javascript,${encodeURIComponent(code)}`
    )) as Readonly<Record<string, string>>;
    expect(module["deepOceanColors"]?.trim()).toBe(cssOf(base));
    expect(code).toContain('data-cuttle-color="deep-ocean"');
  });
});

type Read = { readonly problem: string } | { readonly name: string; readonly theme: Theme };
interface Files {
  readonly readFile: (text: string) => Read;
  readonly freeName: (wanted: string, taken: readonly string[]) => string;
}
const filePath: string = "../demo/playground/editor/file.js";
const { freeName, readFile } = (await import(filePath)) as Files;
const problemOf = (text: string): string => {
  const read = readFile(text);
  return "problem" in read ? read.problem : "";
};
/** The file of a good theme, with other colors in it. */
const fileWith = (colors: Readonly<Record<string, unknown>>, more: object = {}): string =>
  JSON.stringify({
    ...(JSON.parse(jsonOf("ocean", base)) as object),
    colors: { ...base.values, ...colors },
    ...more,
  });

describe("an uploaded file", () => {
  it("gives back what was downloaded", () => {
    expect(readFile(jsonOf("ocean", base))).toEqual({ name: "ocean", theme: base });
    const dark = makeTheme(base, { surface: "#101010", "on-surface": "#ffffff" });
    expect(readFile(jsonOf("Night Sky", dark))).toEqual({ name: "night-sky", theme: dark });
  });

  it.each([
    ["export const ocean = 1;", "not JSON"],
    ["null", "not a color theme"],
    ["[]", "not a color theme"],
    ['{"type":"something"}', "not a color theme"],
    [fileWith({}, { version: 2 }), "newer version"],
    [fileWith({}, { scheme: "blue" }), "scheme"],
    [fileWith({}, { colors: null }), "Primary"],
    [`"${"x".repeat(200_000)}"`, "too large"],
  ])("says what is wrong with %.40s", (text, problem) => {
    expect(problemOf(text)).toContain(problem);
  });

  it("can be from before there were colors for series", () => {
    const names = Object.keys(base.values).filter((name) => name.startsWith("series-"));
    const old = Object.fromEntries(names.map((name) => [name, undefined]));
    const read = readFile(fileWith({ ...old, surface: "#101010" }));
    if ("problem" in read) throw new Error(read.problem);
    for (const name of names)
      expect(contrast(read.theme.values[name] ?? "", "#101010")).toBeGreaterThanOrEqual(3);
    expect(names).toHaveLength(8);
    expect(problemOf(fileWith({ "series-3": "url(x)" }))).toContain("Series 3");
  });

  it("names the colors that are missing or wrong", () => {
    const problem = problemOf(fileWith({ primary: undefined, "on-surface": "blueish", focus: 7 }));
    expect(problem).toBe("3 colors are missing or wrong: Primary, Text, Focus ring.");
  });

  it.each([
    ["primary", "#fff; } * { display: none"],
    ["primary", "url(https://example.com/x)"],
    ["scrim", "url(https://example.com/x)"],
    ["scrim", "rgb(0 0 0 / 50%); --x: 1"],
    ["field-fill", "var(--x)"],
    ["primary-shift", "red"],
    ["tint-scale", "1; color: red"],
    ["hover-toward", "}"],
  ])("cannot bring other CSS in %s", (name, value) => {
    expect(problemOf(fileWith({ [name]: value }))).toContain("1 color is missing or wrong");
  });

  it("leaves out what it does not know", () => {
    const read = readFile(fileWith({ extra: "#ffffff", "x:y;": "#ffffff" }));
    expect(read).toEqual({ name: "ocean", theme: base });
  });

  it("gets a name that is free", () => {
    expect(freeName("ocean", ["light"])).toBe("ocean");
    expect(freeName("ocean", ["ocean", "ocean-2"])).toBe("ocean-3");
  });
});
