import { defineConfig } from "vitest/config";

/** Opens the built site as GitHub Pages serves it: `npm run docs:build`, then `npm run test:site`. */
export default defineConfig({
  test: {
    include: ["tests/site/**/*.e2e.ts"],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    expect: { poll: { timeout: 8000 } },
  },
});
