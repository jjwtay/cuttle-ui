/**
 * Puts the playground and the docs for AI into the built site. The playground has the same folders as
 * in the repository, because its files find each other by relative paths. Only what a browser asks for
 * goes with it.
 */
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import process from "node:process";

import { bundlePlayground } from "./playground-files.ts";

const ROOT = join(import.meta.dirname, "..");
const SITE = join(ROOT, "docs/.vitepress/dist");
const ORIGINALS = "demo/originals";

/** The files in `node_modules` that a text refers to, from the folder that has `node_modules`. */
export const modulesIn = (text: string): readonly string[] => [
  ...new Set([...text.matchAll(/node_modules\/[\w@./-]+\.\w+/g)].map(([path]) => path)),
];
/** The folder of the package that a file is from. */
export const packageOf = (file: string): string => {
  const [, path = ""] = /^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(file) ?? [];
  return path;
};

/** The start page for AI, for the root of the site. The other pages are in the folder `ai`. */
export const llmsText = (start: string): string =>
  start.replace(/\]\((?!https:)([^)]+)\)/g, "](ai/$1)");

const copy = (path: string): Promise<void> =>
  cp(join(ROOT, path), join(SITE, path), { recursive: true });
const read = (path: string): Promise<string> => readFile(join(ROOT, path), "utf8");

/** The licenses of the packages, which have to go with every copy of them. */
const licensesOf = async (packages: Iterable<string>): Promise<string> => {
  const texts = await Promise.all(
    [...new Set(packages)].toSorted().map(async (folder) => {
      const { name, license } = JSON.parse(await read(`${folder}/package.json`)) as {
        readonly name: string;
        readonly license?: string;
      };
      const files = (await readdir(join(ROOT, folder))).filter((file) =>
        /^(licen[cs]e|notice)/i.test(file),
      );
      const own = await Promise.all(files.map((file) => read(`${folder}/${file}`)));
      return [`${name} (${license ?? "see below"})`, ...own].join("\n\n");
    }),
  );
  return texts.join(`\n\n${"=".repeat(80)}\n\n`);
};

if (process.argv[1] === import.meta.filename) {
  const roboto = [400, 500].map(
    (weight) => `node_modules/@fontsource/roboto/files/roboto-latin-${weight}-normal.woff2`,
  );
  const pages = ["index.html", "needs.js"].map((name) => read(`demo/playground/${name}`));
  const modules = [...modulesIn((await Promise.all(pages)).join("\n")), ...roboto];
  const styles = modulesIn(await read(`${ORIGINALS}/src/main.jsx`)).map(
    (path) => `${ORIGINALS}/${path}`,
  );
  const { inputs } = JSON.parse(await read(`${ORIGINALS}/meta.json`)) as {
    readonly inputs: Readonly<Record<string, unknown>>;
  };
  const bundled = Object.keys(inputs)
    .filter((path) => path.startsWith("node_modules/"))
    .map((path) => `${ORIGINALS}/${path}`);
  await mkdir(SITE, { recursive: true });
  await Promise.all(
    [
      "ai",
      "dist",
      "demo/playground",
      "docs/public/logo.svg",
      `${ORIGINALS}/index.html`,
      `${ORIGINALS}/dist`,
      ...modules,
      ...styles,
    ].map(copy),
  );
  const playground = "demo/playground";
  await bundlePlayground(await read(`${playground}/index.html`), join(SITE, playground));
  await writeFile(join(SITE, "llms.txt"), llmsText(await read("ai/index.md")));
  const licenses = await licensesOf([...modules, ...styles, ...bundled].map(packageOf));
  const own = await read("THIRD-PARTY-NOTICES.md");
  const target = join(SITE, "licenses.txt");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `${own}\n\n${"=".repeat(80)}\n\n${licenses}\n`);
}
