/** The pages of the docs for AI: one for each component, the start page and the guides. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { siteLink } from "../../docs/.vitepress/links.ts";
import { examplesFor } from "./examples.ts";
import { NOTES } from "./notes.ts";
import { COMPONENTS, GAPS, methodsOf, REFERENCE, ROOT, tagsOf } from "./sources.ts";
import type { Component, Described, Named } from "./sources.ts";
import { FIELD_ATTRIBUTES, startPage } from "./start-page.ts";

/** The guides that go along, and the components that they are about. */
const GUIDES: Readonly<Record<string, readonly string[]>> = {
  "data-grid": ["data-grid"],
  "data-tree": ["data-tree"],
  player: ["player"],
  ribbon: ["ribbon"],
  charts: ["sparkline", "meter", "chart", "donut"],
  frameworks: [],
  "custom-theme": [],
};

const code = (name: string): string => `\`${name}\``;
const codes = (names: readonly string[]): string => names.map(code).join(", ");
const list = (title: string, lines: readonly string[]): readonly string[] =>
  lines.length > 0 ? [`**${title}**\n\n${lines.map((line) => `- ${line}`).join("\n")}`] : [];
const line = (title: string, names: readonly string[]): readonly string[] =>
  names.length > 0 ? [`**${title}:** ${names.join(", ")}`] : [];

const isOfEveryField = (name: string, text: string): boolean =>
  FIELD_ATTRIBUTES[name]?.[1] === text;
/** The texts of the component itself, which an app only sets for another language. */
const defaultText = (name: string, text: string): string | undefined =>
  /-(?:label|error)$/.test(name) ? /Default: (.+)$/.exec(text)?.[1] : undefined;

const describeAll = (list_: Described | undefined): readonly string[] =>
  Object.entries(list_ ?? {}).map(
    ([name, [type, text]]) => `${code(name)} (${type === "yes or no" ? "boolean" : type}): ${text}`,
  );
const describeNamed = (named: Named | undefined): readonly string[] =>
  Object.entries(named ?? {}).map(
    ([names, text]) => `${names === "default" ? "no name" : codes(names.split(", "))}: ${text}`,
  );

const isIcon = (text: string): boolean => text.startsWith("Another icon for");
/** The slots. Those for an icon and those of every field only have their names. */
const slotsOf = (tag: string): readonly string[] => {
  const slots = Object.entries(REFERENCE[tag]?.slots ?? {});
  const isShared = ([name, text]: readonly [string, string]): boolean =>
    tag !== "cuttle-text-field" && REFERENCE["cuttle-text-field"]?.slots?.[name] === text;
  const own = slots.filter((slot) => !isIcon(slot[1]) && !isShared(slot));
  return [
    ...list("Slots", describeNamed(Object.fromEntries(own))),
    ...line(
      "Slots of every field",
      slots.filter((slot) => isShared(slot) && !isIcon(slot[1])).map(([name]) => code(name)),
    ),
    ...line(
      "Slots for another icon",
      slots.filter(([, text]) => isIcon(text)).map(([name]) => code(name)),
    ),
  ];
};

/** Everything that a tag has. */
const describeTag = (tag: string): string => {
  const { attributes = {}, properties, events, parts = {}, states = {} } = REFERENCE[tag] ?? {};
  const entries = Object.entries(attributes);
  const texts = entries.flatMap(([name, [, text]]) => {
    const standard = defaultText(name, text);
    return standard === undefined ? [] : [`${code(name)} (${standard})`];
  });
  const shared = entries.filter(([name, [, text]]) => isOfEveryField(name, text));
  const own = entries.filter(
    ([name, [, text]]) => defaultText(name, text) === undefined && !isOfEveryField(name, text),
  );
  return [
    `### ${code(`<${tag}>`)}`,
    ...list("Attributes", describeAll(Object.fromEntries(own))),
    ...line(
      "As every field",
      shared.map(([name]) => code(name)),
    ),
    ...line("Texts, for another language", texts),
    ...list("Properties, only in JavaScript", describeAll(properties)),
    ...list("Events", describeNamed(events)),
    ...slotsOf(tag),
    ...list(
      "Methods",
      methodsOf(tag).map(({ name, text }) => `${code(`${name}()`)}: ${text}`),
    ),
    ...line("Parts", Object.keys(parts).map(code)),
    ...line("States", Object.keys(states).map(code)),
  ].join("\n\n");
};

const guideOf = (name: string): string | undefined =>
  Object.keys(GUIDES).find((guide) => GUIDES[guide]?.includes(name));

const readGuide = (name: string): string => readFileSync(join(ROOT, `docs/${name}.md`), "utf8");
/** What a guide is about, so that nobody reads it without a need. */
const moreIn = (guide: string): string => {
  const about = [...readGuide(guide).matchAll(/^## (.+)$/gm)].map(([, title = ""]) => title);
  return `[The guide](guides/${guide}.md) has more. Only read it for one of these: ${about.join("; ")}.`;
};

const componentPage = (component: Component): string => {
  const { name, title, text, needs } = component;
  const guide = guideOf(name);
  const install = needs ? `\n\n**Install first:** \`npm install ${needs.join(" ")}\`` : "";
  return `${[
    `# ${title}`,
    ...(text ? [text] : []),
    `\`\`\`js\nimport "cuttle-ui/${name}.js";\n\`\`\`${install}`,
    ...list("Good to know", NOTES[name] ?? []),
    ...list(
      "Accessibility gaps",
      (GAPS[name] ?? []).map(({ who, what, instead }) => `${who}: ${what}. ${instead}.`),
    ),
    ...examplesFor(component).map((one) =>
      [`## ${one.title}`, ...(one.text ? [one.text] : []), `\`\`\`html\n${one.code}\n\`\`\``].join(
        "\n\n",
      ),
    ),
    "## Reference",
    ...tagsOf(name).map(describeTag),
    ...(guide ? [moreIn(guide)] : []),
  ].join("\n\n")}\n`;
};

/** The guide with links to GitHub for what is not in the package. */
const withLinks = (text: string): string =>
  text.replace(/\]\(([^)\s]+)\)/g, (_, link: string) => `](${siteLink(link)})`);

/** All pages, by their path in the folder `ai`. */
export const aiDocs = (): Readonly<Record<string, string>> => ({
  "index.md": startPage(),
  ...Object.fromEntries(COMPONENTS.map((one) => [`${one.name}.md`, componentPage(one)])),
  ...Object.fromEntries(
    Object.keys(GUIDES).map((name) => [`guides/${name}.md`, withLinks(readGuide(name))]),
  ),
});
