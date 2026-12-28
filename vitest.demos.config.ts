import { defineConfig } from "vitest/config";

/** Uses the framework demos in three browsers: `npm run build:demos`, then `npm run test:demos`. */
export default defineConfig({
  test: {
    include: ["tests/demos/**/*.e2e.ts"],
    testTimeout: 30_000,
    expect: { poll: { timeout: 5000 } },
    hookTimeout: 30_000,
  },
});
