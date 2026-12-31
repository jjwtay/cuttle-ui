/** GitHub runs every file with tests of the playground, also a new one. */
import { globSync, readFileSync } from "node:fs";

import { expect, it } from "vitest";

const WORKFLOW = readFileSync(".github/workflows/ci.yml", "utf8");
/** What the jobs of the playground give to Vitest: parts of the paths of files. */
const JOBS = [...WORKFLOW.matchAll(/\{ name: [^}]*?, tests: ([^}]+?) \}/g)].map(([, tests = ""]) =>
  tests.replace(/ -t ".*"/, "").split(" "),
);

it("runs every file with tests of the playground in a job", () => {
  const files = globSync("tests/playground/**/*.e2e.ts");
  expect(files.length).toBeGreaterThan(2);
  const forgotten = files.filter((file) => !JOBS.flat().some((part) => file.includes(part)));
  expect(forgotten).toEqual([]);
});

it("names only files that exist in a job", () => {
  const files = globSync("tests/playground/**/*.e2e.ts");
  const unknown = JOBS.flat().filter((part) => !files.some((file) => file.includes(part)));
  expect(unknown).toEqual([]);
});
