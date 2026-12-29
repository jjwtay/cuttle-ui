import { expect, it } from "vitest";

import { problemsOf } from "../scripts/check-dist.ts";

it("accepts files that a browser can load by itself", () => {
  expect(
    problemsOf('import { a } from "./a.js"; export * from "../b/c.js"; import "./d.js";'),
  ).toEqual([]);
});

it("does not take a text for an import", () => {
  expect(problemsOf('fail("$from" must be a list"); fail("the from" must be a list")')).toEqual([]);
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
