/**
 * Bundles the playground for the site into two files: the page, and what its examples load. The
 * examples run in closed off frames, and a browser downloads everything again for each of those. So
 * the page downloads it once, and gives it to them.
 */
import { createHash } from "node:crypto";
import { readdir, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

import { build } from "esbuild";
import type { BuildOptions, OutputFile, Plugin } from "esbuild";

const ROOT = join(import.meta.dirname, "..");
const PLAYGROUND = join(ROOT, "demo/playground");
/** The packages that examples import, in `node_modules`. */
const PACKAGES = ["d3-shape", "d3-path", "d3-array"];
/** Where the bundled files say that they are from. A frame replaces it with what the page gives it. */
const FROM = "https://cuttle-files.invalid/";

/** Finds `cuttle-ui/button.js` in `dist/`, as the import map does. */
const cuttle: Plugin = {
  name: "cuttle-ui",
  setup({ onResolve }) {
    onResolve({ filter: /^cuttle-ui\// }, ({ path }) => ({
      path: join(ROOT, "dist", path.slice("cuttle-ui/".length)),
    }));
  },
};
const options: BuildOptions & { readonly write: false } = {
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  write: false,
  plugins: [cuttle],
  logLevel: "warning",
};

/** The entry points of the library, such as `cuttle-ui/button`, with their files. */
const publicFiles = async (): Promise<Readonly<Record<string, string>>> => {
  const lists = await Promise.all(
    ["", "themes/"].map(async (folder) =>
      (await readdir(join(ROOT, "dist", folder)))
        .filter((file) => file.endsWith(".js"))
        .map((file) => folder + basename(file, ".js")),
    ),
  );
  return Object.fromEntries(
    lists.flat().map((name) => [`cuttle-ui/${name}`, join(ROOT, "dist", `${name}.js`)]),
  );
};
const byName = (files: readonly OutputFile[], folder: string): Readonly<Record<string, string>> =>
  Object.fromEntries(files.map(({ path, text }) => [path.slice(folder.length + 1), text]));

/** What the examples load, as `{ imports, files }`: which file each import is, and the code of each. */
const examplesFile = async (): Promise<string> => {
  const outdir = join(ROOT, "out");
  const { outputFiles } = await build({
    ...options,
    entryPoints: {
      ...(await publicFiles()),
      ...Object.fromEntries(PACKAGES.map((name) => [name, name])),
      frame: join(PLAYGROUND, "frame.js"),
    },
    splitting: true,
    outdir,
    publicPath: FROM,
  });
  const files = byName(outputFiles, outdir);
  const imports = Object.fromEntries([
    ...Object.keys(files).map((name) => [FROM + name, name]),
    ...Object.keys(files)
      .filter((name) => name.startsWith("cuttle-ui/"))
      .map((name) => [name, name]),
    ...PACKAGES.map((name) => [name, `${name}.js`]),
  ]);
  return JSON.stringify({ imports, files });
};
const pageFile = async (): Promise<string> => {
  const { outputFiles } = await build({
    ...options,
    entryPoints: [join(PLAYGROUND, "playground.js")],
    legalComments: "none",
  });
  return outputFiles[0]?.text ?? "";
};

/** So that a browser never puts an old file together with a new one. */
const versionOf = (text: string): string =>
  createHash("sha256").update(text).digest("hex").slice(0, 10);

/** The page with its two files. The second one starts to load at once, and not when the first one asks. */
export const pageWith = (html: string, page: string, examples: string): string =>
  html.replace(
    /<script type="module" src="\.\/playground\.js"><\/script>/,
    `<script>globalThis.cuttleFiles = fetch("./files.json?v=${versionOf(examples)}");</script>
    <script type="module" src="./playground.js?v=${versionOf(page)}"></script>`,
  );

/** Writes the page and its two files into the folder of the playground on the site. */
export const bundlePlayground = async (html: string, folder: string): Promise<void> => {
  const [page, examples] = await Promise.all([pageFile(), examplesFile()]);
  await Promise.all([
    writeFile(join(folder, "playground.js"), page),
    writeFile(join(folder, "files.json"), examples),
    writeFile(join(folder, "index.html"), pageWith(html, page, examples)),
  ]);
};
