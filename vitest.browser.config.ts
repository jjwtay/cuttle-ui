import process from "node:process";

import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

/** The tests that need a real browser: `npm run test:browser`. */
export default defineConfig({
  // Runs at the same time need a cache each, or one of them loads what another is still writing.
  cacheDir: process.env["VITE_CACHE"] ?? "node_modules/.vite",
  optimizeDeps: { include: ["lit", "lit/directives/live.js"] },
  test: {
    include: ["tests/**/*.browser.ts"],
    testTimeout: 4000,
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright(),
      instances: [{ browser: "chromium" }, { browser: "firefox" }, { browser: "webkit" }],
    },
  },
});
