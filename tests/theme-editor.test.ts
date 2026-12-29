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
    expect(["Deep Ocean!", "  ", "2 blues", "Été"].map(nameOf)).toEqual([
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
