import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { expect, it } from "vitest";

const FOLDER = resolve("demo/playground");

/** Follows all imports from a file, as a browser would, and returns those it cannot find. */
const missingFrom = (start: string, map: Readonly<Record<string, string>>): readonly string[] => {
  const seen = new Set<string>();
  const missing = new Set<string>();
  const visit = (file: string): void => {
    if (seen.has(file)) return;
    seen.add(file);
    const text = readFileSync(file, "utf8").replaceAll(/`(?:\\.|[^`\\])*`/gs, "");
    for (const [, name = ""] of text.matchAll(
      /^(?:import|export)\s*(?:[\w*{][^"';]*\bfrom\s*)?["']([^"']+)["']/gm,
    )) {
      // Our own modules only exist after a build, which checks them itself.
      if (name.startsWith("cuttle-ui/")) continue;
      const target = map[name];
      const path = target ? resolve(FOLDER, target) : resolve(dirname(file), name);
      if ((target ?? name).startsWith(".") && existsSync(path)) visit(path);
      else missing.add(name);
    }
  };
  visit(start);
  return [...missing];
};

it("has every module that the playground needs in its import map", () => {
  const page = readFileSync(`${FOLDER}/index.html`, "utf8");
  const text = /<script type="importmap">(.*?)<\/script>/s.exec(page)?.[1] ?? "";
  const { imports } = JSON.parse(text) as { imports: Record<string, string> };
  expect(missingFrom(`${FOLDER}/playground.js`, imports)).toEqual([]);
});
