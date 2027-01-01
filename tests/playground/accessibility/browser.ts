/** Opens pages with our components in a theme, for the accessibility tests. */

import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";

import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll } from "vitest";

import { serve } from "../../../scripts/serve.ts";
import { THEMES } from "./looks.ts";

/** Where the packages are that the charts need. */
const FILES = Object.fromEntries(
  ["d3-array", "d3-path", "d3-shape"].map((name) => [
    name,
    `/node_modules/${name}/dist/${name}.mjs`,
  ]),
);
const MODULES =
  "accordion alert app-bar avatar badge breadcrumb button button-group calendar card carousel chart checkbox chip color-panel color-picker combobox data-grid data-tree date-picker date-range-picker date-time-picker dialog divider donut drawer file-field list menu meter nav pagination player popover progress radio-group refresh ribbon select sheet skeleton slider sparkline swipe switch tab-bar table tabs text-field textarea time-picker toast toggle-group toolbar tooltip tree";

export interface Look {
  readonly theme: string;
  readonly color?: string;
  /** In high contrast mode. */
  readonly forced?: boolean;
  /** How many times as large the space between things is. */
  readonly spacing?: number;
}
/** Opens a page with this HTML in it, and waits until it shows. */
export type Show = (html: string, look: Look) => Promise<Page>;

/** Starts a browser and a server for the tests of one file, and stops both after them. */
export const useBrowser = (): Show => {
  let server: Server;
  let browser: Browser;
  beforeAll(async () => {
    server = await serve(join(import.meta.dirname, "../../.."), 0);
    browser = await chromium.launch();
  });
  afterAll(async () => {
    await browser.close();
    server.close();
  });

  return async (html, { theme, color = "light", forced = false, spacing = 1 }) => {
    const page = await browser.newPage({ viewport: { width: 800, height: 1600 } });
    await page.emulateMedia({
      reducedMotion: "reduce",
      forcedColors: forced ? "active" : "none",
    });
    const name = THEMES[theme];
    const body = `<!doctype html><html lang="en" data-cuttle-color="${color}"><title>Test</title>
      <style>body { background: var(--cuttle-color-surface); color: var(--cuttle-color-on-surface); }</style>
      <script type="importmap">${JSON.stringify({ imports: { "cuttle-ui/": "/dist/", ...FILES } })}</script>
      <script type="module">
        import { setStyleTheme } from "cuttle-ui/theme.js";
        import { ${name} } from "cuttle-ui/themes/${theme}.js";
        ${MODULES.split(" ")
          .map((module) => `import "cuttle-ui/${module}.js";`)
          .join("\n")}
        const spaces = [4, 8, 12, 16, 24, 32]
          .map((size, index) => \`--cuttle-space-\${index + 1}: \${size * ${spacing}}px;\`)
          .join("");
        setStyleTheme({ ...${name}, variables: ${name}.variables + spaces });
        await Promise.all([...document.querySelectorAll("main *")].map((one) => one.updateComplete));
        requestAnimationFrame(() => requestAnimationFrame(() => (window.done = true)));
      </script><main>${html}</main>`;
    await page.route("**/demo/test.html", (route) =>
      route.fulfill({ contentType: "text/html", body }),
    );
    await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/demo/test.html`);
    await page.waitForFunction("window.done");
    return page;
  };
};
