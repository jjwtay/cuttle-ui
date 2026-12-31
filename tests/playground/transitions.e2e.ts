/** The small app of the guide about going from page to page. */
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

import { chromium, firefox, webkit } from "playwright";
import type { Browser, BrowserContextOptions, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { serve } from "../../scripts/serve.ts";

/** The names of ours that were seen since the last time. */
const seen = async (page: Page): Promise<readonly string[]> => {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset["motion"]))
    .toBe(undefined);
  return page.evaluate(() => {
    const all = Reflect.get(globalThis, "seen") as Set<string>;
    const names = [...all].filter((name) => name.startsWith("page-")).toSorted();
    all.clear();
    return names;
  });
};
const focused = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent.trim());

describe.each(Object.entries({ chromium, firefox, webkit }))(
  "from page to page in %s",
  (_, type) => {
    let [server, browser]: [Server | undefined, Browser | undefined] = [undefined, undefined];
    beforeAll(async () => {
      server = await serve(new URL("../..", import.meta.url).pathname, 0);
      browser = await type.launch();
    });
    afterAll(async () => {
      await browser?.close();
      server?.close();
    });
    const open = async (options: BrowserContextOptions = {}): Promise<Page> => {
      if (!browser || !server) throw new Error("The browser has not started");
      const context = await browser.newContext({
        viewport: { width: 390, height: 700 },
        ...options,
      });
      const page = await context.newPage();
      // What moves, by its name in the CSS.
      await page.addInitScript(() => {
        const names = new Set<string>();
        Reflect.set(globalThis, "seen", names);
        const look = (): void => {
          for (const one of document.getAnimations())
            if (one instanceof CSSAnimation) names.add(one.animationName);
          requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      });
      const { port } = server.address() as AddressInfo;
      await page.goto(`http://127.0.0.1:${port}/demo/playground/transitions/index.html`);
      await page.locator(".trip").first().waitFor();
      return page;
    };
    it("slides forward and back, with the focus and the place in the list", async () => {
      const page = await open();
      await page.evaluate(() => scrollTo(0, 200));
      await page.locator(".trip").nth(1).click();
      await page.getByRole("heading", { name: "A day in Senja" }).waitFor();
      expect(await seen(page)).toEqual(["page-from-end", "page-to-start"]);
      await expect.poll(() => focused(page)).toBe("back");
      await page.locator("#back").click();
      await page.locator(".trip").first().waitFor();
      expect(await seen(page)).toEqual(["page-from-start", "page-to-end"]);
      await expect.poll(() => focused(page)).toBe("Senja");
      expect(await page.evaluate(() => scrollY)).toBe(200);
    });

    it("grows and fades without sliding", async () => {
      const page = await open();
      for (const motion of ["grow", "fade"]) {
        await page.locator(`cuttle-toggle[value=${motion}]`).click();
        await page.locator(".trip").first().click();
        await page.getByRole("heading", { name: "A day in Reine" }).waitFor();
        expect(await seen(page)).toEqual([]);
        await page.locator("#back").click();
        await page.locator(".trip").first().waitFor();
        expect(await seen(page)).toEqual([]);
      }
    });

    it("does not move for a reader who asked for that", async () => {
      const page = await open({ reducedMotion: "reduce" });
      await page.locator(".trip").first().click();
      await page.getByRole("heading", { name: "A day in Reine" }).waitFor();
      expect(await seen(page)).toEqual([]);
    });
  },
);
