/** Bundles Lit and mingo, each into the only published file that needs it. */
import { build } from "esbuild";

await build({
  entryPoints: ["dist/internal/lit.js", "dist/internal/mingo.js"],
  outdir: "dist/internal",
  allowOverwrite: true,
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  sourcemap: true,
  legalComments: "inline",
});
