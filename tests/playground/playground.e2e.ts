import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

import { chromium, firefox, webkit } from "playwright";
import type { Browser, FrameLocator, Page } from "playwright";
import { afterAll, beforeAll, describe, it } from "vitest";

import { serve } from "../../scripts/serve.ts";

let server: Server;
let address: string;

beforeAll(async () => {
  server = await serve(`${import.meta.dirname}/../..`, 0);
  address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});

const write = async (page: Page, box: ReturnType<Page["locator"]>, code: string): Promise<void> => {
  await box.locator(".cm-content").click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(code);
};

const choose = async (page: Page, label: string, option: string): Promise<void> => {
  await page.getByRole("combobox", { name: label }).click();
  // Playwright does not know the roles that components have without an attribute.
  await page.locator("cuttle-option:visible").getByText(option, { exact: true }).click();
};
const valueOf = (page: Page, selector: string): Promise<string> =>
  page.locator(selector).evaluate((element) => (element as HTMLInputElement).value);

describe.concurrent.each([chromium, firefox, webkit].map((type) => [type.name(), type] as const))(
  "the playground in %s",
  (_, type) => {
    let browser: Browser;
    beforeAll(async () => {
      browser = await type.launch();
    });
    afterAll(() => browser.close());

    const open = async (
      path = "",
    ): Promise<{
      page: Page;
      box: ReturnType<Page["locator"]>;
      result: FrameLocator;
      errors: string[];
    }> => {
      const page = await browser.newPage();
      page.setDefaultTimeout(8000);
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(`${address}/demo/playground/${path}`);
      const box = page.locator(".box").first();
      const result = box.frameLocator("iframe:not(.loading)").first();
      await result.locator("cuttle-button button").first().waitFor();
      return { page, box, result, errors };
    };

    it("updates the result while typing, keeps it when the theme changes, and resets it", async ({
      expect,
    }) => {
      const { page, box, result, errors } = await open();
      await write(page, box, '<cuttle-button intent="primary">Changed</cuttle-button>');
      const changed = result.locator("cuttle-button", { hasText: "Changed" }).locator("button");
      await changed.waitFor();

      await choose(page, "Theme", "Tailwind (shadcn/ui)");
      await expect
        .poll(() => changed.evaluate((element) => getComputedStyle(element).backgroundColor))
        .toBe("rgb(23, 23, 23)");
      await choose(page, "Color", "dark");
      await expect
        .poll(() => changed.evaluate((element) => getComputedStyle(element).backgroundColor))
        .toBe("rgb(229, 229, 229)");
      expect(page.url()).toContain("component=button&theme=shadcn&color=dark");

      await box.getByRole("button", { name: "Reset" }).click();
      await result.locator("cuttle-button", { hasText: "Cancel" }).waitFor();
      expect(errors).toEqual([]);
      await page.close();
    });

    it("opens with the theme in the address", async ({ expect }) => {
      const { page, result } = await open("?theme=shadcn&color=dark");
      expect(await valueOf(page, "#theme")).toBe("shadcn");
      expect(await valueOf(page, "#color")).toBe("dark");
      await expect
        .poll(() =>
          result.locator("html").evaluate((element) => getComputedStyle(element).backgroundColor),
        )
        .toBe("rgb(10, 10, 10)");
      await page.close();
    });

    it("opens a report about what is shown", async ({ expect }) => {
      const { page } = await open("?component=button&theme=shadcn&color=dark");
      await page.context().route("https://github.com/**", (route) => route.fulfill({ body: "" }));
      const [report] = await Promise.all([
        page.context().waitForEvent("request", (one) => one.url().includes("/issues/new")),
        page.getByRole("button", { name: "Report a problem" }).click(),
      ]);
      const { searchParams } = new URL(report.url());
      expect(searchParams.get("component")).toBe("Button");
      expect(searchParams.get("theme")).toBe("Tailwind (shadcn/ui), dark");
      expect(searchParams.get("link")).toContain("#button-basic");
      await page.context().close();
    });

    it(
      "shows every example of every component without an error",
      { timeout: 90_000 },
      async ({ expect }) => {
        const { page } = await open();
        const links = page.getByRole("navigation", { name: "Components" }).getByRole("link");
        const count = await links.count();
        expect(count).toBe(16);
        for (let index = 0; index < count; index++) {
          await links.nth(index).click();
          const article = page.locator("article:not([hidden])");
          await article.locator("iframe:not(.loading)").first().waitFor();
          await expect
            .poll(() => article.locator("iframe.loading").count(), { timeout: 5000 })
            .toBe(0);
          expect(await article.locator(".error:not([hidden])").allTextContents()).toEqual([]);
        }
        await page.close();
      },
    );

    it("lists the sections beside the page, and keeps the list in view", async ({ expect }) => {
      const { page } = await open();
      const sections = page.getByRole("navigation", { name: "On this page" });
      const top = async (): Promise<number> => (await sections.boundingBox())?.y ?? -1;
      const before = await top();
      await sections.getByRole("link", { name: "Disabled" }).click();
      await sections.locator("a[aria-current]", { hasText: "Disabled" }).waitFor();
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300);
      expect(await top()).toBe(before);
      expect(page.url()).toContain("#button-disabled");
      await page.close();
    });

    it("has both menus in a small window too", async ({ expect }) => {
      const { page } = await open();
      await page.setViewportSize({ width: 500, height: 800 });
      const components = page.getByRole("navigation", { name: "Components" });
      expect(await components.isVisible()).toBe(false);
      await page.getByRole("button", { name: "Components" }).click();
      await components.getByRole("link", { name: "Button" }).waitFor();
      await page.keyboard.press("Escape");
      await components.waitFor({ state: "hidden" });
      await choose(page, "Section", "Sizes");
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
      const bar = await page.locator("header").boundingBox();
      const sections = await page.locator("#sections-bar").boundingBox();
      expect(sections?.y, "below the title bar").toBeCloseTo(bar?.height ?? 0, 0);
      await page.close();
    });

    it("shows the focus and the edges of buttons in Windows high contrast mode", async ({
      expect,
    }) => {
      for (const theme of ["material-2", "shadcn"]) {
        const { page, result } = await open(`?theme=${theme}`);
        await page.emulateMedia({ forcedColors: "active" });
        const button = result.locator("cuttle-button button").first();
        await button.focus();
        const look = await button.evaluate((element) => {
          const {
            outlineStyle,
            outlineWidth,
            borderTopStyle,
            borderTopWidth,
            backgroundColor,
            color,
          } = getComputedStyle(element);
          const active = matchMedia("(forced-colors: active)").matches;
          return {
            active,
            outlineStyle,
            outlineWidth,
            borderTopStyle,
            borderTopWidth,
            same: backgroundColor === color,
          };
        });
        expect(look).toEqual({
          active: true,
          outlineStyle: "solid",
          outlineWidth: "2px",
          borderTopStyle: "solid",
          borderTopWidth: "1px",
          same: false,
        });
        await page.close();
      }
    });

    it("shows an error in the box, and keeps the code away from the page", async ({ expect }) => {
      const { page, box } = await open();
      await write(page, box, "<script>parent.document.title = 'changed'</script>");
      await box.locator(".error:not([hidden])").waitFor();
      expect(await page.title()).toBe("Cuttle playground");
      await write(page, box, "<cuttle-button>Fine again</cuttle-button>");
      await box.locator(".error[hidden]").waitFor({ state: "attached" });
      await page.close();
    });
  },
);
