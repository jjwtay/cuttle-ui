import { expect, it } from "vitest";

import { siteLink } from "../docs/.vitepress/links.ts";
import { pageWith } from "../scripts/playground-files.ts";
import { llmsText, modulesIn, packageOf } from "../scripts/site-playground.ts";

it("finds the files that a page takes from node_modules, each once", () => {
  const text = `"a": "../../node_modules/@a/b/dist/index.js", url("../../node_modules/c/c.css")
    "../../node_modules/c/c.css"`;
  expect(modulesIn(text)).toEqual(["node_modules/@a/b/dist/index.js", "node_modules/c/c.css"]);
});

it.each([
  ["node_modules/c/c.css", "node_modules/c"],
  ["demo/originals/node_modules/@a/b/dist/index.js", "demo/originals/node_modules/@a/b"],
  ["node_modules/a/node_modules/b/index.js", "node_modules/a/node_modules/b"],
])("knows that %s is from %s", (file, folder) => {
  expect(packageOf(file)).toBe(folder);
});

it("puts the two files of the playground in its page, each with a version", () => {
  const html = '<head><script type="module" src="./playground.js"></script></head>';
  const versions = (page: string, examples: string): readonly string[] =>
    [...pageWith(html, page, examples).matchAll(/([\w.]+)\?v=(\w{10})/g)].map(
      ([, file = "", version = ""]) => `${file} ${version}`,
    );
  const [first, second] = versions("a", "b");
  expect(first).toMatch(/^files\.json /);
  expect(second).toMatch(/^playground\.js /);
  expect(versions("a", "c")).toEqual([expect.not.stringContaining(first ?? ""), second]);
});

it("sends links to other files of the repository to GitHub", () => {
  expect(siteLink("../demo")).toBe("https://github.com/jjwtay/cuttle-ui/blob/main/demo");
  expect(siteLink("./frameworks.md")).toBe("./frameworks.md");
});

it("leads from llms.txt to the pages for AI, which are in a folder on the site", () => {
  const start =
    "# Cuttle for AI\n\n[Button](button.md), [React](guides/frameworks.md), [d3](https://d3js.org)";
  expect(llmsText(start)).toContain(
    "[Button](ai/button.md), [React](ai/guides/frameworks.md), [d3](https://d3js.org)",
  );
});
