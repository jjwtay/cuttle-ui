/** How the playground on the site loads: from a few files, that all its examples share. */
import { chromium, firefox, webkit } from "playwright";
import type { Browser, Page } from "playwright";
import { preview } from "vite";
import type { PreviewServer } from "vite";
import { afterAll, beforeAll, describe, it } from "vitest";

import { COMPONENTS } from "../../scripts/ai-docs/sources.ts";

let server: PreviewServer;
let site: string;

beforeAll(async () => {
  server = await preview({
    base: "/cuttle-ui/",
    configFile: false,
    build: { outDir: "docs/.vitepress/dist" },
    preview: { host: "127.0.0.1", port: 4198 },
  });
  site = server.resolvedUrls?.local[0] ?? "";
});
afterAll(() => server.close());

const open = async (browser: Browser, component: string): Promise<[Page, string[], string[]]> => {
  const page = await browser.newPage();
  page.setDefaultTimeout(15_000);
  const files: string[] = [];
  const problems: string[] = [];
  page.on("request", (request) => {
    // What a page makes itself is no download.
    if (request.url().startsWith("http")) files.push(request.url());
  });
  page.on("pageerror", ({ message }) => {
    // The browser only says with it that it goes on in the next frame.
    if (!message.startsWith("ResizeObserver loop")) problems.push(message);
  });
  await page.goto(`${site}demo/playground/index.html?component=${component}`);
  return [page, files, problems];
};
/** Waits until every example of the page that shows is ready. */
const ready = async (page: Page, component: string): Promise<void> => {
  const count = COMPONENTS.find(({ name }) => name === component)?.examples.length ?? 0;
  await page.waitForFunction(
    ([name, wanted]) =>
      document.querySelectorAll(`[id^="${name}-"] .result iframe:not(.loading)`).length === wanted,
    [component, count] as const,
  );
};

describe.each([chromium, firefox, webkit].map((type) => [type.name(), type] as const))(
  "the playground on the site in %s",
  (_, type) => {
    let browser: Browser;
    beforeAll(async () => {
      browser = await type.launch();
    });
    afterAll(() => browser.close());

    it("shows all examples of the data grid after a few downloads", async ({ expect }) => {
      const [page, files, problems] = await open(browser, "data-grid");
      await ready(page, "data-grid");
      expect(files.length, files.join("\n")).toBeLessThan(15);
      const large = files.filter((file) => /files\.json|playground\.js/.test(file));
      expect(large, "both only once").toHaveLength(2);
      expect(problems).toEqual([]);
      await page.close();
    });

    it("runs what an example imports, in its font, also after a change", async ({ expect }) => {
      const [page, , problems] = await open(browser, "toast");
      const box = page.locator("#toast-basic");
      const result = box.frameLocator("iframe:not(.loading)");
      const font = (): Promise<boolean> =>
        result.locator("html").evaluate(async () => {
          await document.fonts.ready;
          return [...document.fonts].some(({ status }) => status === "loaded");
        });
      await expect.poll(font).toBe(true);
      await box.locator(".cm-content").click();
      await page.keyboard.press("ControlOrMeta+A");
      await page.keyboard.insertText(
        '<script type="module">import { toast } from "cuttle-ui/toast.js"; toast("It works");</script>',
      );
      await result.getByText("It works").waitFor();
      expect(problems).toEqual([]);
      await page.close();
    });
  },
);

it(
  "runs every example of every component from the site",
  { timeout: 60_000 },
  async ({ expect }) => {
    const browser = await chromium.launch();
    const names = COMPONENTS.map(({ name }) => name);
    const wrong: string[] = [];
    const work = async (): Promise<void> => {
      for (let name = names.shift(); name; name = names.shift()) {
        const [page, , problems] = await open(browser, name);
        await ready(page, name);
        const errors = await page.locator(".error:visible").allTextContents();
        wrong.push(...[...errors, ...problems].map((problem) => `${name}: ${problem}`));
        await page.close();
      }
    };
    await Promise.all([work(), work(), work(), work()]);
    expect(wrong).toEqual([]);
    await browser.close();
  },
);
