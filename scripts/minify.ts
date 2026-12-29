/** Makes the published files smaller, each by itself. The source maps still lead to our TypeScript. */
import { globSync } from "node:fs";

import { build } from "esbuild";

/** These are done when they are bundled. */
const DONE = ["dist/internal/lit.js", "dist/internal/mingo.js"];

await build({
  entryPoints: globSync("dist/**/*.js").filter((file) => !DONE.includes(file)),
  outdir: "dist",
  outbase: "dist",
  allowOverwrite: true,
  format: "esm",
  target: "es2022",
  minify: true,
  sourcemap: true,
});
