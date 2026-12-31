/** Writes the docs for AI into the folder `ai`, which is published with the package. */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { aiDocs } from "./ai-docs/pages.ts";
import { ROOT } from "./ai-docs/sources.ts";

const folder = join(ROOT, "ai");
await rm(folder, { recursive: true, force: true });
for (const [path, text] of Object.entries(aiDocs())) {
  const file = join(folder, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text);
}
