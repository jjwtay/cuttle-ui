import process from "node:process";

import { defineConfig } from "vitest/config";

/** Uses the playground as a reader does, in three browsers: `npm run test:playground`. */
export default defineConfig({
  test: {
    include: ["tests/playground/**/*.e2e.ts"],
    testTimeout: 30_000,
    // Files run at the same time, each with its own browser, and with so many pages at once. More
    // is not faster: a page keeps a processor core busy, and the machines of GitHub have four.
    maxWorkers: process.env["CI"] ? 2 : 3,
    maxConcurrency: process.env["CI"] ? 2 : 5,
    expect: { poll: { timeout: 5000 } },
    hookTimeout: 30_000,
  },
});
