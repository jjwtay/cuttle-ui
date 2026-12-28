import { defineConfig } from "vitest/config";

const TESTS = ["tests/**/*.test.ts"];

export default defineConfig({
  test: { include: TESTS, typecheck: { enabled: true, include: TESTS } },
});
