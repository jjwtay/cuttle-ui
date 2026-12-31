/** Every custom event is documented: in the README, in the playground and in the types for React. */
import { globSync, readFileSync } from "node:fs";

import { expect, it } from "vitest";

const path: string = "../demo/playground/reference.js";
const { REFERENCE } = (await import(path)) as {
  REFERENCE: Readonly<Record<string, { readonly events?: Readonly<Record<string, string>> }>>;
};
const documented = Object.entries(REFERENCE).flatMap(([tag, { events = {} }]) =>
  Object.keys(events)
    .filter((name) => name.startsWith("cuttle-"))
    .map((name) => `${tag} ${name}`),
);
const names = [...new Set(documented.map((one) => one.split(" ")[1]))].toSorted();
const matches = (text: string, pattern: RegExp): string[] =>
  [...text.matchAll(pattern)].map((match) => match[1] ?? "");

it("lists every custom event of every component in the README, and no others", () => {
  let event = "";
  const listed = readFileSync("README.md", "utf8")
    .split("\n")
    .flatMap((line) => {
      event = /^- \*\*`(cuttle-[\w-]+)`\*\*$/.exec(line)?.[1] ?? event;
      const [, tags = ""] = /^ {2}- ((?:`<cuttle-[\w-]+>`(?:, )?)+): /.exec(line) ?? [];
      return matches(tags, /`<([\w-]+)>`/g).map((tag) => `${tag} ${event}`);
    });
  expect(listed.toSorted()).toEqual(documented.toSorted());
});

it("documents every custom event that the components send", () => {
  const source = globSync("src/internal/**/*.ts")
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const calls = [...source.matchAll(/new CustomEvent\(([^;]*?)[,)]/gs)].flatMap(([, first = ""]) =>
    matches(first, /"(cuttle-[\w-]+)"/g),
  );
  expect([...new Set(calls)].toSorted()).toEqual(names);
});

it("has a type for every custom event in React", () => {
  const types = matches(readFileSync("src/react.ts", "utf8"), /"on(cuttle-[\w-]+)"/g);
  expect([...new Set(types)].toSorted()).toEqual(names);
});
