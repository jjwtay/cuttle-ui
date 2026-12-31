/** The links in the guides to a page of the playground open that page. */
import { globSync, readFileSync } from "node:fs";

import { expect, it } from "vitest";

const path: string = "../demo/playground/examples.js";
const { COMPONENTS } = (await import(path)) as {
  COMPONENTS: readonly { readonly name: string }[];
};

it("names a component that the playground has, in every link to one", () => {
  const names = new Set(COMPONENTS.map(({ name }) => name));
  const links = globSync(["README.md", "docs/*.md"]).flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(/playground\/index\.html([?#][^)\s"]*)/g)].map(
      ([, rest = ""]) => ({ file, rest }),
    ),
  );
  expect(links.length).toBeGreaterThan(0);
  // What is after `#` is a part of the page, and says nothing about which page it is.
  const wrong = links.filter(({ rest }) => {
    const component = new URLSearchParams(rest.split("#")[0]).get("component");
    return component === null || !names.has(component);
  });
  expect(wrong).toEqual([]);
});
