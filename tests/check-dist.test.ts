import { describe, expect, it } from "vitest";

import { hasComments, isMinified, problemsOf } from "../scripts/check-dist.ts";

it("accepts files that a browser can load by itself", () => {
  expect(
    problemsOf('import { a } from "./a.js"; export * from "../b/c.js"; import "./d.js";'),
  ).toEqual([]);
});

it("does not take a text for an import", () => {
  expect(problemsOf('fail("$from" must be a list"); fail("the from" must be a list")')).toEqual([]);
  expect(problemsOf('new Set(["active","from","time"])')).toEqual([]);
});

it.each([
  ['import { html } from "lit";', 'imports "lit"'],
  ['import "./styles.css";', 'imports "./styles.css"'],
  ['const a = await import("react");', 'imports "react"'],
  ['import { a } from "./a";', 'imports "./a"'],
  ["if (process.env.NODE_ENV) {}", "uses process.env"],
])("refuses %s", (text, problem) => {
  expect(problemsOf(text)).toEqual([problem]);
});

it("accepts only the import that is allowed for a file", () => {
  const text = 'import type { A } from "react"; import type { B } from "vue";';
  expect(problemsOf(text, ["react"])).toEqual(['imports "vue"']);
});

it("finds comments, which only make a file larger, but keeps a license", () => {
  expect(hasComments("/** What it does. */\nexport const a = 1;")).toBe(true);
  expect(hasComments("export const a = 1;\n  // Why.\n")).toBe(true);
  expect(
    hasComments(
      "/*! MIT */\nconst a = `\n  /* In CSS. */`;\n/**\n * @license\n */\n//# sourceMappingURL=a.js.map",
    ),
  ).toBe(false);
});

describe("whether a file is minified", () => {
  it.each([
    ['import{a}from"./a.js";export const b=()=>a;\n//# sourceMappingURL=b.js.map\n', true],
    ["const css=`\n  .a { color: red; }\n`;export{css};\n", true],
    ['import { a } from "./a.js";\nexport const b = () => a;\n', false],
    ["const b = () => {\n    return 1;\n};\n", false],
  ])("knows it of %j", (text, expected) => {
    expect(isMinified(text)).toBe(expected);
  });
});
