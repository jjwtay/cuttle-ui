/** What a finger moves, with real touches. Only Chromium can make them in a test. */
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { serve } from "../../scripts/serve.ts";

let [server, browser]: [Server | undefined, Browser | undefined] = [undefined, undefined];
beforeAll(async () => {
  server = await serve(new URL("../..", import.meta.url).pathname, 0);
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});
afterEach(async () => {
  for (const context of browser?.contexts() ?? []) await context.close();
});

interface Phone {
  readonly page: Page;
  /** Drags with a finger that starts in the middle of an element, and lets go after a short stop. */
  readonly drag: (selector: string, x: number, y: number) => Promise<void>;
  /** Holds a finger still on an element, and lets go. */
  readonly hold: (selector: string, time: number) => Promise<void>;
  /** Holds something until it is lifted, takes it over each of these, and lets go at the last. */
  readonly carry: (selector: string, over: readonly string[], time: number) => Promise<void>;
}
const NAMES = ["swipe", "refresh", "sheet", "carousel", "menu", "button", "list", "data-tree"];

const open = async (body: string): Promise<Phone> => {
  if (!browser || !server) throw new Error("The browser has not started");
  const context = await browser.newContext({
    viewport: { width: 390, height: 700 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const html = `<!doctype html><meta name="viewport" content="width=device-width" />
    <style>body { margin: 0; height: 2000px; }</style>${body}
    <script type="module">
      import { setStyleTheme } from "${base}/dist/theme.js";
      import { ios } from "${base}/dist/themes/ios.js";
      ${NAMES.map((name) => `import "${base}/dist/${name}.js";`).join("\n")}
      setStyleTheme(ios);
      document.body.dataset.ready = "";
    </script>`;
  await page.route("**/touch.html", (route) =>
    route.fulfill({ contentType: "text/html", body: html }),
  );
  await page.goto(`${base}/touch.html`);
  await page.locator("body[data-ready]").waitFor();
  const session = await context.newCDPSession(page);
  const touch = (type: string, x?: number, y?: number): Promise<unknown> =>
    session.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: x === undefined || y === undefined ? [] : [{ x, y }],
    });
  const middle = async (selector: string): Promise<{ readonly x: number; readonly y: number }> => {
    const box = await page.locator(selector).first().boundingBox();
    if (!box) throw new Error(`There is no ${selector}`);
    return { x: box.x + box.width / 2, y: box.y + Math.min(box.height / 2, 60) };
  };
  return {
    page,
    drag: async (selector, x, y) => {
      const from = await middle(selector);
      await touch("touchStart", from.x, from.y);
      for (let step = 1; step <= 10; step++) {
        await touch("touchMove", from.x + (x * step) / 10, from.y + (y * step) / 10);
        await page.waitForTimeout(16);
      }
      await page.waitForTimeout(120);
      await touch("touchMove", from.x + x, from.y + y);
      await touch("touchEnd");
    },
    hold: async (selector, time) => {
      const { x, y } = await middle(selector);
      await touch("touchStart", x, y);
      await page.waitForTimeout(time);
      await touch("touchEnd");
    },
    carry: async (selector, over, time) => {
      let from = await middle(selector);
      await touch("touchStart", from.x, from.y);
      await page.waitForTimeout(450);
      for (const one of over) {
        const to = await middle(one);
        for (let step = 1; step <= 10; step++) {
          const part = step / 10;
          await touch(
            "touchMove",
            from.x + (to.x - from.x) * part,
            from.y + (to.y - from.y) * part,
          );
          await page.waitForTimeout(16);
        }
        from = to;
        await page.waitForTimeout(time);
      }
      await touch("touchEnd");
    },
  };
};
const scrolled = (page: Page): Promise<number> => page.evaluate(() => Math.round(scrollY));
const attribute = (page: Page, selector: string, name: string): Promise<string | null> =>
  page.locator(selector).first().getAttribute(name);

describe("a finger", () => {
  it("swipes a row to the side, and scrolls the page over it", async () => {
    const { page, drag } = await open(
      `<cuttle-list>${`<cuttle-swipe><cuttle-list-item interactive>Mail</cuttle-list-item>
      <cuttle-swipe-action slot="end" value="a">Archive</cuttle-swipe-action></cuttle-swipe>`.repeat(
        20,
      )}</cuttle-list>`,
    );
    await drag("cuttle-list-item", -100, 6);
    await expect
      .poll(() => attribute(page, 'cuttle-swipe [part="base"][data-side]', "data-side"))
      .toBe("end");
    expect(await scrolled(page)).toBe(0);
    await page.locator("cuttle-list-item").nth(3).tap();
    await expect.poll(() => page.locator('cuttle-swipe [part="base"][data-side]').count()).toBe(0);
    await drag("cuttle-list-item", 4, -200);
    await expect.poll(() => scrolled(page)).toBeGreaterThan(100);
    expect(await page.locator('cuttle-swipe [part="base"][data-side]').count()).toBe(0);
  });

  it("pulls a page down to load it again, but only from its top", async () => {
    const { page, drag } = await open(
      `<cuttle-refresh><div class="news" style="height: 1500px">News</div></cuttle-refresh>`,
    );
    const loads = (): Promise<string | null> => attribute(page, "cuttle-refresh", "loading");
    await page.evaluate(() => scrollTo(0, 150));
    await drag(".news", 0, 100);
    expect(await loads()).toBeNull();
    await page.evaluate(() => scrollTo(0, 0));
    await drag(".news", 0, 200);
    await expect.poll(loads).toBe("");
    expect(await scrolled(page)).toBe(0);
  });

  it("moves a sheet by its content, which scrolls when the sheet is at its highest", async () => {
    const { page, drag } = await open(
      `<cuttle-sheet open><h3 slot="title">Places</h3><div class="tall" style="height: 2000px">Reine</div></cuttle-sheet>`,
    );
    const height = (): Promise<string | null> => attribute(page, "cuttle-sheet", "height");
    const inner = (): Promise<number> =>
      page.locator('cuttle-sheet [part="content"]').evaluate((one) => Math.round(one.scrollTop));
    await expect.poll(height).toBe("50");
    await page.waitForTimeout(500);
    await drag(".tall", 0, -250);
    await expect.poll(height).toBe("95");
    expect([await inner(), await scrolled(page)]).toEqual([0, 0]);
    await page.waitForTimeout(500);
    await drag(".tall", 0, -40);
    await expect.poll(inner).toBeGreaterThan(10);
    expect(await height()).toBe("95");
    await page.waitForTimeout(500);
    await drag('cuttle-sheet [part="header"]', 0, 260);
    await expect.poll(height).toBe("50");
  });

  it("moves a carousel, which has no arrows then", async () => {
    const { page, drag } = await open(
      `<cuttle-carousel style="width: 260px; margin-left: 100px">${`<cuttle-carousel-item><div style="height: 200px">Reine</div></cuttle-carousel-item>`.repeat(3)}</cuttle-carousel>`,
    );
    await expect.poll(() => page.locator('[part~="dot"]').count()).toBe(3);
    await drag("cuttle-carousel-item", -180, 4);
    await expect.poll(() => attribute(page, "cuttle-carousel", "index")).toBe("1");
    expect(await page.locator('[part~="next"]').isVisible()).toBe(false);
  });

  it("holds a picture for its menu, and drags the menu down", async () => {
    const { page, drag, hold } =
      await open(`<p id="photo" style="height: 200px; margin: 0">Photo</p>
      <cuttle-menu from-bottom="phone" hold-for="photo"><cuttle-button slot="trigger">More</cuttle-button>
      <cuttle-menu-item>Copy</cuttle-menu-item><cuttle-menu-item>Delete</cuttle-menu-item></cuttle-menu>`);
    const isOpen = (): Promise<string | null> => attribute(page, "cuttle-menu", "open");
    await hold("#photo", 150);
    await page.waitForTimeout(500);
    expect(await isOpen()).toBeNull();
    await hold("#photo", 800);
    expect(await isOpen()).toBe("");
    await page.waitForTimeout(500);
    expect(await isOpen()).toBe("");
    await drag("cuttle-menu-item", 0, 160);
    await expect.poll(isOpen).toBeNull();
  });

  describe("on a data tree", () => {
    const TREE = `<cuttle-data-tree movable label="Places" page-size="4"></cuttle-data-tree>
      <p id="what"></p><script type="module">
        const tree = document.querySelector("cuttle-data-tree");
        tree.data = Array.from({ length: 12 }, (_, at) => ({ id: "r" + at, name: "Row " + at }));
        tree.renderRow = ({ id, name }) =>
          Object.assign(document.createElement("span"), { id, textContent: name });
        tree.addEventListener("cuttle-move", ({ detail: { items, index } }) => {
          document.querySelector("#what").textContent = items[0].row.id + " to " + index;
        });
      </script>`;

    it("scrolls the page when it moves at once", async () => {
      const { page, drag } = await open(TREE);
      await drag("#r3", 4, -120);
      await expect.poll(() => scrolled(page)).toBeGreaterThan(50);
      expect(await page.locator("#what").textContent()).toBe("");
    });

    it("takes a row along to another page, and does not lose it when its own page goes", async () => {
      const { page, carry } = await open(TREE);
      await carry("#r1", ['cuttle-data-tree-pager [part~="next"]'], 0);
      expect(await page.locator("#what").textContent()).toBe("");
      const turned = page.locator("#r6").waitFor();
      await carry("#r1", ['cuttle-data-tree-pager [part~="next"]', "#r6"], 900);
      await turned;
      // In the middle of a row without others in it, so below that one.
      await expect.poll(() => page.locator("#what").textContent()).toMatch(/^r1 to [56]$/);
      expect(await scrolled(page)).toBe(0);
    });

    it("opens the menu when it holds still, which stays open", async () => {
      const { page, hold } = await open(TREE);
      const item = page.locator('cuttle-data-tree [part~="move-down"]');
      await hold("#r1", 800);
      await item.waitFor();
      await page.waitForTimeout(500);
      await item.tap();
      await expect.poll(() => page.locator("#what").textContent()).toBe("r1 to 2");
    });
  });
});
