import process from "node:process";

import { defineConfig } from "vitest/config";

/** Uses the playground as a reader does, in three browsers: `npm run test:playground`. */
export default defineConfig({
  test: {
    include: ["tests/playground/**/*.e2e.ts"],
    testTimeout: 30_000,
    // The machines of GitHub are too small for more pages at once.
    maxConcurrency: process.env["CI"] ? 2 : 5,
    expect: { poll: { timeout: 5000 } },
    hookTimeout: 30_000,
  },
});
