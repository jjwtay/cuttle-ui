/** Which examples of the playground an AI gets, and how: few and short, without what it can guess. */
import type { Component, Example } from "./sources.ts";

/** They show every value of an attribute, which the reference says in one line. */
const ONLY_LOOKS =
  /^(?:Variants|Intents|Sizes|Colors|States|Disabled|Skinny|Changing|Your own look)/;
/** The same few lines for every field. One field has them. */
const FORM = "In a form";
const WITH_FORM = "text-field";
/** How many characters of examples a component gets, and how long the first one can be. */
const ROOM = 2200;
/** For the components with many, those that most apps need. */
const CHOSEN: Readonly<Record<string, readonly string[]>> = {
  "data-grid": ["Settings of the columns", "Components in cells", "Pages"],
};

/** The code without the CSS that only places it in the playground. */
export const withoutLayout = (code: string): string =>
  code.replace(/^<style>\n {2}body \{[^}]*\}\n<\/style>\n+/, "");
/** The code with short icons. The start page says what `<svg>…</svg>` stands for. */
const withShortIcons = (code: string): string =>
  code.replace(/<svg([^>]*)>[^]*?<\/svg>/g, (_, attributes: string) => {
    const [slot = ""] = / slot="[^"]*"/.exec(attributes) ?? [];
    return `<svg${slot}>…</svg>`;
  });

/** The examples for one component. */
export const examplesFor = ({ name, examples }: Component): readonly Example[] => {
  const short = examples.map((one) => ({
    ...one,
    // A chart in an example has drawings that are not icons.
    code: withoutLayout(
      one.code.includes('viewBox="0 0 24 24"') ? withShortIcons(one.code) : one.code,
    ),
  }));
  const chosen = CHOSEN[name];
  if (chosen) return short.filter(({ title }) => chosen.includes(title));
  let room = ROOM;
  const fitting = short.filter(({ title, code }) => {
    if (ONLY_LOOKS.test(title) || (title === FORM && name !== WITH_FORM)) return false;
    if (code.length > room) return false;
    room -= code.length;
    return true;
  });
  if (fitting.length > 0) return fitting;
  return short.toSorted((one, other) => one.code.length - other.code.length).slice(0, 1);
};
