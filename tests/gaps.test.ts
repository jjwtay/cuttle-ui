/** What a component cannot do for every reader is written down, everywhere where an app would look. */
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { aiDocs } from "../scripts/ai-docs/pages.ts";
import { COMPONENTS } from "../scripts/ai-docs/sources.ts";
import type { Gap } from "../scripts/ai-docs/sources.ts";

const path: string = "../demo/playground/gaps.js";
const { GAPS } = (await import(path)) as {
  readonly GAPS: Readonly<Record<string, readonly Gap[]>>;
};
const gaps = Object.entries(GAPS).flatMap(([name, list]) => list.map((gap) => ({ name, ...gap })));
const guide = readFileSync("docs/accessibility.md", "utf8");
/** The cells of the table with the gaps, without the spaces that line them up. */
const rows = guide
  .split("\n")
  .filter((line) => line.startsWith("| `<cuttle-"))
  .map((line) =>
    line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim()),
  );

it("only has gaps of components that exist", () => {
  const names = COMPONENTS.map(({ name }) => name);
  expect(Object.keys(GAPS).filter((name) => !names.includes(name))).toEqual([]);
  expect(gaps.length).toBeGreaterThan(0);
});

it("has the same gaps in the guide, and no others", () => {
  expect(rows).toEqual(
    gaps.map(({ name, who, what, instead }) => [`\`<cuttle-${name}>\``, who, what, instead]),
  );
});

describe.each(gaps)("$name: $what", ({ name, who, what, instead }) => {
  it("says who it is about, what does not work, and what to do instead", () => {
    for (const text of [who, what, instead]) expect(text).toMatch(/^[A-Z].*[^.]$/s);
  });

  it("is in the docs for AI", () => {
    const page = aiDocs()[`${name}.md`];
    expect(page).toContain("**Accessibility gaps**");
    expect(page).toContain(`${who}: ${what}. ${instead}`);
  });
});

it("is not on the page of a component without one", () => {
  expect(GAPS).not.toHaveProperty("button");
  expect(aiDocs()["button.md"]).not.toContain("Accessibility gaps");
});

it("can be found from the README and from the menu of the guides", () => {
  expect(readFileSync("README.md", "utf8")).toContain("cuttle-ui/accessibility)");
  expect(readFileSync("docs/.vitepress/config.ts", "utf8")).toContain('link: "/accessibility"');
});
