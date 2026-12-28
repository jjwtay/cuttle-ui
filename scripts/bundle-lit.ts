/** Bundles Lit into `dist/internal/lit.js`, the only published file that needs it. */
import { build } from "esbuild";

await build({
  entryPoints: ["dist/internal/lit.js"],
  outfile: "dist/internal/lit.js",
  allowOverwrite: true,
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  sourcemap: true,
  legalComments: "inline",
});
