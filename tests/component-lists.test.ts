/** The README and the guide name every component, so that nobody has to look for one. */
import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

const path: string = "../demo/playground/examples.js";
const { COMPONENTS } = (await import(path)) as {
  COMPONENTS: readonly { readonly title: string; readonly category: string }[];
};
/** The names in the lists, such as `- **Data:** data grid, player`. */
const listed = (file: string): readonly string[] =>
  [...readFileSync(file, "utf8").matchAll(/^- \*\*\w+:\*\* ([a-z ,]+)$/gm)]
    .flatMap(([, names = ""]) => names.split(", "))
    .toSorted();

it.each(["README.md", "docs/getting-started.md"])("names every component in %s", (file) => {
  expect(listed(file)).toEqual(COMPONENTS.map(({ title }) => title.toLowerCase()).toSorted());
});
