import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

/** Vue has to know which tags are not its own components. */
const isCustomElement = (tag: string): boolean => tag.startsWith("cuttle-");

export default defineConfig({
  base: "./",
  plugins: [vue({ template: { compilerOptions: { isCustomElement } } })],
});
