/** The docs for AI are complete, short and in the package, and lead nowhere that does not exist. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { withoutLayout } from "../scripts/ai-docs/examples.ts";
import { HINTS, NOTES } from "../scripts/ai-docs/notes.ts";
import { aiDocs } from "../scripts/ai-docs/pages.ts";
import { COMPONENTS, methodsOf, REFERENCE, tagsOf } from "../scripts/ai-docs/sources.ts";

const docs = aiDocs();
const page = (name: string): string => docs[name] ?? "";
const start = page("index.md");
const read = (path: string): string => readFileSync(path, "utf8");
const linksIn = (text: string): readonly string[] =>
  [...text.matchAll(/\]\(([^)\s]+)\)/g)].map(([, link = ""]) => link);

it("has a page for every component, and the start page leads to all of them", () => {
  for (const { name } of COMPONENTS) {
    expect(page(`${name}.md`), name).toContain(`import "cuttle-ui/${name}.js";`);
    expect(linksIn(start), name).toContain(`${name}.md`);
  }
});

describe.each(COMPONENTS.map(({ name }) => name))("%s", (name) => {
  const text = page(`${name}.md`);

  it("has every tag, attribute, property, event, slot, part and state", () => {
    expect(tagsOf(name)).toContain(`cuttle-${name}`);
    for (const tag of tagsOf(name)) {
      expect(text).toContain(`\`<${tag}>\``);
      const { attributes, properties, events, slots, parts, states } = REFERENCE[tag] ?? {};
      const names = [attributes, properties, events, slots, parts, states]
        .flatMap((list) => Object.keys(list ?? {}))
        .flatMap((one) => one.split(", "))
        .filter((one) => one !== "default");
      expect(names.filter((one) => !text.includes(`\`${one}\``))).toEqual([]);
    }
  });

  it("is short, so that an AI reads all of it", () => {
    // These two have by far the most to say.
    const limits = new Map([
      ["data-grid", 12_200],
      ["data-tree", 11_000],
    ]);
    expect(text.length).toBeLessThan(limits.get(name) ?? 6500);
  });
});

it("explains once what every field has, and only names it at the fields", () => {
  for (const name of ["name", "required", "disabled", "help", "error"]) {
    expect(start).toContain(`\`${name}\``);
    expect(page("select.md")).not.toContain(`- \`${name}\``);
  }
  expect(page("select.md")).toContain("As every field");
});

it("knows the methods of a component, also those that it shares with others", () => {
  expect(methodsOf("cuttle-dialog").map(({ name }) => name)).toEqual(["show", "close"]);
  expect(methodsOf("cuttle-player").map(({ name }) => name)).toContain("play");
  // Every field has these, so only the start page has them.
  expect(methodsOf("cuttle-select").map(({ name }) => name)).not.toContain("setCustomValidity");
  expect(start).toContain("setCustomValidity(");
});

it("says what to install for the widgets that need another package", () => {
  expect(page("chart.md")).toContain("npm install d3-shape d3-array");
  expect(start).toContain("npm install d3-shape");
  expect(page("button.md")).not.toContain("npm install");
});

it("keeps the start page short", () => {
  expect(start.length).toBeLessThan(8500);
});

it("leaves out how an example is laid out in the playground", () => {
  const code = `<style>\n  body { display: flex; gap: 12px; }\n</style>\n\n<cuttle-button>A</cuttle-button>`;
  expect(withoutLayout(code)).toBe("<cuttle-button>A</cuttle-button>");
  const own = `<style>\n  .big { color: red; }\n</style>\n\n<p class="big">A</p>`;
  expect(withoutLayout(own)).toBe(own);
});

it("only has notes and hints for components that exist", () => {
  const names = COMPONENTS.map(({ name }) => name);
  expect(Object.keys({ ...NOTES, ...HINTS }).filter((name) => !names.includes(name))).toEqual([]);
});

it("only leads to pages that are there", () => {
  const dead = Object.entries(docs).flatMap(([file, text]) =>
    linksIn(text)
      .filter((link) => !/^(https:|#)/.test(link))
      .filter((link) => !(join(dirname(file), link.split("#")[0] ?? "") in docs))
      .map((link) => `${file}: ${link}`),
  );
  expect(dead).toEqual([]);
});

describe("the package", () => {
  const { files, scripts } = JSON.parse(read("package.json")) as {
    readonly files: readonly string[];
    readonly scripts: Readonly<Record<string, string>>;
  };
  const readme = read("README.md");

  it("has the docs, made new with every build", () => {
    expect(files).toContain("ai");
    expect(scripts["build"]).toContain("node scripts/ai-docs.ts");
    expect(scripts["clean"]).toContain(" ai");
    expect(read(".gitignore").split("\n")).toContain("/ai/");
  });

  it("leads an AI to them at the top of the README", () => {
    expect(readme.slice(0, 700)).toContain("node_modules/cuttle-ui/ai/index.md");
  });

  it("has a README without wide gaps, whose links also work in the package", () => {
    expect(readme).not.toMatch(/ {40}/);
    const inPackage = ["LICENSE", "THIRD-PARTY-NOTICES.md"];
    const dead = linksIn(readme).filter(
      (link) => !/^(https:|#)/.test(link) && !(inPackage.includes(link) && existsSync(link)),
    );
    expect(dead).toEqual([]);
  });
});
