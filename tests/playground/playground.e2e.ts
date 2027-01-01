import { readFile } from "node:fs/promises";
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
  await page.getByRole("combobox", { name: label, exact: true }).click();
  // Playwright does not know the roles that components have without an attribute.
  await page.locator("cuttle-option:visible").getByText(option, { exact: true }).click();
};
const valueOf = (page: Page, selector: string): Promise<string> =>
  page.locator(selector).evaluate((element) => (element as HTMLInputElement).value);

/** Goes to a small page, and says which themes it shows. */
const themesAt = async (page: Page, query = ""): Promise<string[]> => {
  await page.goto(`${address}/demo/playground/?component=divider${query}`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("#color cuttle-option").first().waitFor({ state: "attached" });
  return [await valueOf(page, "#theme"), await valueOf(page, "#color")];
};

const BROWSERS = [chromium, firefox, webkit].map((type) => [type.name(), type] as const);
/** Opens the playground, and waits until the first example shows. */
const openIn = async (
  browser: Browser,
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

describe.concurrent.each(BROWSERS)("the playground in %s", (_, type) => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await type.launch();
  });
  afterAll(() => browser.close());

  const open = (path = ""): ReturnType<typeof openIn> => openIn(browser, path);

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

  it("opens with the themes that the reader chose last, unless the address has others", async ({
    expect,
  }) => {
    const { page } = await open();
    await choose(page, "Theme", "Fluent");
    await choose(page, "Color", "dark");
    expect(await themesAt(page)).toEqual(["fluent", "dark"]);
    expect(page.url()).toContain("theme=fluent&color=dark");

    // A link shows what it says, and is not a choice of the reader.
    expect(await themesAt(page, "&theme=bootstrap&color=light")).toEqual(["bootstrap", "light"]);
    expect(await themesAt(page, "&theme=bootstrap")).toEqual(["bootstrap", "dark"]);
    expect(await themesAt(page)).toEqual(["fluent", "dark"]);
    await page.close();
  });

  it("opens with the first themes when what is saved makes no sense", async ({ expect }) => {
    const { page } = await open();
    await choose(page, "Theme", "Fluent");
    // It can be from an older version, or from another page of the same site.
    for (const saved of ["{", "null", '{ "theme": "gone", "color": 1 }']) {
      await page.evaluate((text) => {
        for (const key of Object.keys(localStorage)) localStorage.setItem(key, text);
      }, saved);
      expect(await themesAt(page)).toEqual(["material-2", "light"]);
    }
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

  it("lists the sections beside the page, and keeps the list in view", async ({ expect }) => {
    const { page } = await open();
    const sections = page.locator("#sections");
    const top = async (): Promise<number> => (await sections.boundingBox())?.y ?? -1;
    const before = await top();
    await sections.getByRole("link", { name: "Disabled" }).click();
    await page.locator("#sections cuttle-nav-item[current]", { hasText: "Disabled" }).waitFor();
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300);
    expect(await top()).toBe(before);
    expect(page.url()).toContain("#button-disabled");
    await page.close();
  });

  it("only opens the group of the component that shows, and keeps those of the reader", async ({
    expect,
  }) => {
    const { page } = await open("?component=menu");
    const menu = page.locator("#components");
    const names = (): Promise<string[]> => menu.locator("cuttle-nav-item:visible").allInnerTexts();
    const opened = (): Promise<unknown[]> =>
      menu
        .locator("cuttle-nav-group")
        .evaluateAll((all) =>
          all.filter((one) => one.hasAttribute("open")).map((one) => Reflect.get(one, "label")),
        );
    expect(await opened()).toEqual(["Popups"]);
    expect(await names()).toContain("Menu");
    // The list was 47 rows long before. This one has to stay short with more components.
    const groups = await menu.locator("cuttle-nav-group").count();
    expect(groups + (await names()).length).toBeLessThan(20);
    await menu.getByRole("button", { name: "Data", exact: true }).click();
    await menu.getByRole("link", { name: "Table", exact: true }).click();
    await page.locator("h2:visible", { hasText: "Table" }).waitFor();
    expect(await opened()).toEqual(["Data", "Popups"]);
    await page.goBack();
    await expect.poll(() => page.url()).toContain("component=menu");
    await page.close();
  });

  it("marks what needs another package, and says what to install", async ({ expect }) => {
    const { page } = await open("?component=chart");
    const marked = page.locator("#components cuttle-nav-item", { hasText: "Needs d3" });
    expect((await marked.allInnerTexts())[0]).toContain("Chart");
    await page.locator("h2:visible", { hasText: "Needs d3" }).waitFor();
    const box = await page.locator(".needs:visible").innerText();
    expect(box).toContain("npm install d3-shape d3-array");
    expect(box).toContain('"d3-path": "/node_modules/d3-path/dist/d3-path.mjs"');
    await page.close();
  });

  it("says what a component cannot do for every reader, and what to do instead", async ({
    expect,
  }) => {
    const { page } = await open("?component=tooltip");
    const box = page.locator(".gaps:visible");
    const text = await box.innerText();
    expect(text).toContain("Anybody with a touch screen: A finger on a button");
    expect(text).toContain("Instead: ");
    const other = await open("?component=button");
    expect(await other.page.locator(".gaps").count()).toBe(0);
    await Promise.all([page.close(), other.page.close()]);
  });

  it("finds a component by a part of its name, or by its group", async ({ expect }) => {
    const { page } = await open();
    const menu = page.locator("#components");
    const find = page.getByRole("searchbox", { name: "Find a component" });
    const names = async (): Promise<string[]> =>
      (await menu.locator("cuttle-nav-item:visible").allInnerTexts()).map((one) => one.trim());
    const before = await names();
    await find.fill("PICK");
    await expect
      .poll(names)
      .toEqual([
        "Date picker",
        "Date range picker",
        "Time picker",
        "Date and time picker",
        "Color picker",
      ]);
    await find.fill("feedback");
    await expect.poll(names).toEqual(["Alert", "Toast", "Progress", "Skeleton"]);
    await find.fill("nothing like this");
    await page.getByRole("status").getByText("No component has this name").waitFor();
    expect(await names()).toEqual([]);
    await find.fill("");
    await expect.poll(names).toEqual(before);
    await find.fill("tree");
    await expect.poll(names).toEqual(["Data tree", "Tree view"]);
    await find.fill("tree v");
    await find.press("Enter");
    await page.locator("h2:visible", { hasText: "Tree view" }).waitFor();
    expect(await valueOf(page, "#find")).toBe("");
    await expect.poll(names).toContain("Tree view");
    await page.close();
  });

  it("shows the toolbars at both sides of an app, beside the app bar in the menu", async ({
    expect,
  }) => {
    const { page, box, result, errors } = await open("?component=toolbar");
    const group = page.locator("#side cuttle-nav-group", {
      has: page.locator("cuttle-nav-item", { hasText: "App bar" }),
    });
    await expect
      .poll(() => group.locator("cuttle-nav-item", { hasText: "Toolbar" }).count())
      .toBe(1);
    const [left, right] = [0, 1].map((place) => result.locator("cuttle-toolbar").nth(place));
    const panel = result.locator("aside");
    const layers = right?.locator("cuttle-button[aria-label=Layers]");
    await layers?.waitFor();
    expect(await panel.isVisible()).toBe(false);
    await layers?.click();
    await expect.poll(() => panel.innerText()).toContain("Layers");
    // Both bars are at the edges, with the page and the panel between them.
    const [around, first, last] = await Promise.all(
      [box.locator("iframe:not(.loading)").first(), left, right].map((one) => one?.boundingBox()),
    );
    expect((first?.x ?? 99) - (around?.x ?? 0)).toBeLessThan(2);
    const edge = (one: typeof around): number => (one?.x ?? 0) + (one?.width ?? 0);
    expect(edge(around) - edge(last)).toBeLessThan(2);
    // Normal bars are wider, and those with text more so.
    const widthWith = async (choice: string): Promise<number> => {
      await result.locator("cuttle-toggle", { hasText: choice }).click();
      await page.waitForTimeout(200);
      return (await left?.boundingBox())?.width ?? 0;
    };
    const [skinny, normal, text] = [
      first?.width ?? 0,
      await widthWith("Normal"),
      await widthWith("With text"),
    ];
    expect(skinny).toBe(32);
    expect(normal).toBeGreaterThan(skinny);
    expect(text).toBeGreaterThan(normal);
    await layers?.click();
    await expect.poll(() => panel.isVisible()).toBe(false);
    expect(errors).toEqual([]);
    await page.close();
  });

  it("has both menus in a small window too", async ({ expect }) => {
    const { page } = await open();
    await page.setViewportSize({ width: 700, height: 800 });
    const components = page.locator("#components");
    await components.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: "Components" }).click();
    await components.getByRole("link", { name: "Button", exact: true }).waitFor();
    await page.keyboard.press("Escape");
    await components.waitFor({ state: "hidden" });
    await choose(page, "Section", "Sizes");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
    const bar = await page.locator("#bar").boundingBox();
    const sections = await page.locator("#sections-bar").boundingBox();
    expect(sections?.y, "below the title bar").toBeCloseTo(bar?.height ?? 0, 0);
    await page.close();
  });

  it("gives an example the width of a phone, and most of its height", async ({ expect }) => {
    const { page } = await open();
    await page.setViewportSize({ width: 390, height: 844 });
    const frame = page.locator("#button-sizes iframe:not(.loading)");
    await choose(page, "Section", "Sizes");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
    expect(await frame.boundingBox()).toMatchObject({ x: 0, width: 390 });

    // Only one low bar stays at the top, with both menus.
    const bar = await page.locator("#sections-bar").boundingBox();
    expect(bar?.y).toBe(0);
    expect(bar?.height).toBeLessThanOrEqual(64);
    await expect.poll(() => valueOf(page, "#section")).toBe("button-sizes");
    const title = await page.locator("#bar").boundingBox();
    expect((title?.y ?? 0) + (title?.height ?? 0), "the title bar is gone").toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: "Components" }).click();
    await page.locator("#components").getByRole("link", { name: "Button", exact: true }).waitFor();
    await page.close();
  });

  it("fills every phone with what is for a phone, and shows it as one on a large screen", async ({
    expect,
  }) => {
    const { page } = await open();
    await page.goto(`${address}/demo/playground/?component=tab-bar`);
    const frame = page.locator("#tab-bar-basic iframe:not(.loading)");
    const width = async (): Promise<number | undefined> => (await frame.boundingBox())?.width;
    await expect.poll(width).toBe(390);
    for (const phone of [360, 430, 540]) {
      await page.setViewportSize({ width: phone, height: 900 });
      await expect.poll(width).toBe(phone);
    }
    await page.close();
  });

  it("knows how high an example is before the reader gets there", async ({ expect }) => {
    const { page } = await open();
    await page.setViewportSize({ width: 390, height: 844 });
    const heights = (): Promise<readonly number[]> =>
      page
        .locator("article:not([hidden]) .result iframe:not(.loading)")
        .evaluateAll((frames) => frames.map((frame) => frame.getBoundingClientRect().height));
    // One row of buttons is lower than the 150px that a frame has by itself.
    await expect.poll(async () => (await heights())[0]).toBeLessThan(130);
    await page.goto(`${address}/demo/playground/?component=meter`);
    const boxes = page.locator("article:not([hidden]) .box");
    await boxes.first().waitFor();
    const count = await boxes.count();
    await expect.poll(async () => (await heights()).length).toBe(count);
    const before = await heights();
    for (const section of await page.locator("article section:has(.box)").all())
      await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    expect(await heights()).toEqual(before);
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

  it("makes a color theme, shows it everywhere, and downloads it", async ({ expect }) => {
    const { page, result, errors } = await open();
    const solid = result.locator('cuttle-button[intent="primary"] button').first();
    const fill = (): Promise<string> =>
      solid.evaluate((element) => getComputedStyle(element).backgroundColor);
    const code = (name: string): ReturnType<Page["locator"]> =>
      page.getByRole("textbox", { name, exact: true });
    await page.getByRole("button", { name: "Customize" }).click();

    await code("Primary").fill("#0f766e");
    await code("Primary").press("Tab");
    await expect.poll(fill).toBe("rgb(15, 118, 110)");
    expect(await valueOf(page, "#color")).toBe("my-colors");
    await page.getByLabel("Pick: Primary", { exact: true }).fill("#9d174d");
    await expect.poll(fill).toBe("rgb(157, 23, 77)");
    expect(await code("Name").inputValue()).toBe("my-colors");

    // Another style theme keeps the colors, and an example that is new has them too.
    await choose(page, "Theme", "Bootstrap");
    await expect.poll(fill).toBe("rgb(157, 23, 77)");
    await write(
      page,
      page.locator(".box").first(),
      "<cuttle-button intent=primary>New</cuttle-button>",
    );
    await result.getByText("New").waitFor();
    await expect.poll(fill).toBe("rgb(157, 23, 77)");

    await code("Name").fill("Deep Rose");
    await code("Name").press("Tab");
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download JSON" }).click(),
    ]);
    expect(file.suggestedFilename()).toBe("deep-rose.json");
    const made = JSON.parse(await readFile(await file.path(), "utf8")) as {
      readonly colors: Readonly<Record<string, string>>;
    };
    expect(made.colors["primary"]).toBe("#9d174d");
    expect(await valueOf(page, "#color")).toBe("deep-rose");

    await page.locator("#editor").getByRole("button", { name: "Reset", exact: true }).click();
    await expect.poll(fill).not.toBe("rgb(157, 23, 77)");
    expect(await valueOf(page, "#color")).toBe("light");
    expect(errors).toEqual([]);
    await page.close();
  });

  it("keeps color themes after a reload, takes files, and deletes", async ({ expect }) => {
    const { page, result, errors } = await open();
    const editor = page.locator("#editor");
    const name = page.getByRole("textbox", { name: "Name", exact: true });
    const primary = page.getByRole("textbox", { name: "Primary", exact: true });
    const upload = (file: string, text: string): Promise<void> =>
      editor.locator('cuttle-tab-panel:visible input[type="file"]').setInputFiles({
        name: file,
        mimeType: "application/json",
        buffer: Buffer.from(text),
      });
    const shown = (): Promise<string> =>
      result
        .locator('cuttle-button[intent="primary"] button')
        .first()
        .evaluate((element) => getComputedStyle(element).backgroundColor);
    await page.getByRole("button", { name: "Customize" }).click();
    await primary.fill("#0f766e");
    await primary.press("Tab");
    await name.fill("Sea");
    await name.press("Tab");
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download JSON" }).click(),
    ]);
    const text = await readFile(await file.path(), "utf8");

    expect(page.url()).toContain("color=sea");
    await page.reload();
    await expect.poll(shown).toBe("rgb(15, 118, 110)");
    expect(await valueOf(page, "#color")).toBe("sea");

    await page.getByRole("button", { name: "Customize" }).click();
    await upload("broken.json", text.replace("#0f766e", "url(x)"));
    await page.getByText("1 color is missing or wrong: Primary.").waitFor();
    await upload("sea.json", text);
    await page.getByText("Added as sea-2.").waitFor();
    expect(await valueOf(page, "#color")).toBe("sea-2");
    expect(await name.inputValue()).toBe("sea-2");

    // A change to one of yours is not a copy, and a reset takes it back.
    await primary.fill("#9d174d");
    await primary.press("Tab");
    await expect.poll(shown).toBe("rgb(157, 23, 77)");
    expect(await valueOf(page, "#color")).toBe("sea-2");
    await editor.getByRole("button", { name: "Reset", exact: true }).click();
    await expect.poll(shown).toBe("rgb(15, 118, 110)");

    await editor.getByRole("button", { name: "Delete", exact: true }).click();
    await page.getByText("Delete sea-2?").waitFor();
    await page
      .locator("#editor ~ cuttle-dialog")
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await expect.poll(() => valueOf(page, "#color")).toBe("light");
    await page.reload();
    await page.locator("#color cuttle-option").first().waitFor({ state: "attached" });
    expect(await page.locator("#color cuttle-option").allTextContents()).toEqual([
      "light",
      "dark",
      "vibrant",
      "sea (yours)",
    ]);
    expect(errors).toEqual([]);
    await page.close();
  });

  it("makes a style theme, shows it everywhere, and takes its file back", async ({ expect }) => {
    const { page, result, errors } = await open("?theme=bootstrap");
    const editor = page.locator("#editor");
    const look = (): Promise<string[]> =>
      result
        .locator("cuttle-button button")
        .first()
        .evaluate((element) => {
          const { borderRadius, fontFamily, fontSize } = getComputedStyle(element);
          return [borderRadius, fontFamily.split(",")[0] ?? "", fontSize];
        });
    const slider = (name: string): ReturnType<Page["locator"]> =>
      editor.getByRole("slider", { name, exact: true });
    await page.getByRole("button", { name: "Customize" }).click();
    await editor.locator("cuttle-tab", { hasText: "Style" }).click();
    await slider("Corners of controls").press("End");
    await expect.poll(async () => (await look())[0]).toBe("24px");
    expect(await valueOf(page, "#theme")).toBe("my-style");
    await choose(page, "Font", "Monospace");
    await slider("Text size").press("End");
    await slider("Spacing").press("End");
    const padding = (): Promise<string> =>
      result
        .locator("cuttle-button button")
        .first()
        .evaluate((element) => getComputedStyle(element).paddingInlineStart);
    await expect.poll(padding).toBe("18px");
    await expect.poll(look).toEqual(["24px", "ui-monospace", "24px"]);
    // It says what follows, and hides what changes nothing.
    await editor
      .getByText(/^Changes: .* and \d+ more\.$/)
      .first()
      .waitFor();

    await editor.getByText("Exact values").click();
    const focus = editor.getByRole("textbox", { name: "Focus ring, exactly (px)", exact: true });
    await focus.fill("0");
    await focus.press("Tab");
    await editor.getByText("From 2 to 6").waitFor();

    const [file] = await Promise.all([
      page.waitForEvent("download"),
      editor.getByRole("button", { name: "Download JSON" }).click(),
    ]);
    expect(file.suggestedFilename()).toBe("my-style.json");
    const text = await readFile(await file.path(), "utf8");

    await page.reload();
    await expect.poll(look).toEqual(["24px", "ui-monospace", "24px"]);
    await page.getByRole("button", { name: "Customize" }).click();
    const upload = (): Promise<void> =>
      editor.locator('cuttle-tab-panel:visible input[type="file"]').setInputFiles({
        name: "my-style.json",
        mimeType: "application/json",
        buffer: Buffer.from(text),
      });
    await upload();
    await page.getByText("This is a style theme. Upload it in the tab Style.").waitFor();
    await editor.locator("cuttle-tab", { hasText: "Style" }).click();
    await editor.getByRole("button", { name: "Delete", exact: true }).click();
    await page
      .locator("#editor ~ cuttle-dialog")
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await expect.poll(() => valueOf(page, "#theme")).toBe("bootstrap");
    await expect.poll(async () => (await look())[0]).toBe("6px");
    await upload();
    await page.getByText("Added as my-style.").waitFor();
    await expect.poll(async () => (await look())[0]).toBe("24px");
    expect(errors).toEqual([]);
    await page.close();
  });

  it("has an editor without accessibility problems, beside the page", async ({ expect }) => {
    const { page } = await open("?theme=material-2");
    await page.setViewportSize({ width: 1400, height: 800 });
    await page.getByRole("button", { name: "Customize" }).click();
    const text = page.getByRole("textbox", { name: "Text", exact: true });
    await text.fill("#aaaaaa");
    await text.press("Tab");
    await page.getByText("All other colors").click();
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const problems = (): Promise<string[]> =>
      page.evaluate(async () => {
        const { axe } = window as unknown as {
          axe: {
            run: (
              where: string,
              how: object,
            ) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }>;
          };
        };
        await Promise.all(document.getAnimations().map((animation) => animation.finished));
        const { violations } = await axe.run("#editor", {
          // It does not find children in a slot.
          rules: { "aria-required-children": { enabled: false } },
        });
        return violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`);
      });
    for (const theme of [
      "Material 2",
      "Material 3",
      "Bootstrap",
      "Tailwind (shadcn/ui)",
      "Fluent",
      "iOS",
    ]) {
      await choose(page, "Theme", theme);
      const found = await problems();
      expect(found, theme).toEqual([]);
      await page.locator("#editor").locator("cuttle-tab", { hasText: "Style" }).click();
      expect(await problems(), `${theme}, style`).toEqual([]);
      await page.locator("#editor").locator("cuttle-tab", { hasText: "Colors" }).click();
      const panel = await page.locator("#editor dialog > [part=panel]").boundingBox();
      const main = await page.locator("#pages").boundingBox();
      expect((main?.x ?? 0) + (main?.width ?? 0), theme).toBeLessThanOrEqual(panel?.x ?? 0);
    }
    await page.close();
  });

  it("says which colors are hard to read, and corrects them", async ({ expect }) => {
    const { page } = await open("?theme=shadcn&color=dark");
    await page.getByRole("button", { name: "Customize" }).click();
    const check = page.locator("#editor .check");
    await expect.poll(() => check.textContent()).toContain("enough contrast");
    const text = page.getByRole("textbox", { name: "Text", exact: true });
    await text.fill("not a color");
    await text.press("Tab");
    await page.getByText("Not a color, such as").waitFor();
    await text.fill("#444");
    await text.press("Tab");
    await expect.poll(() => check.textContent()).toContain("Text, on background");
    // The editor itself keeps its own colors.
    const own = await page
      .locator("#editor")
      .evaluate((element) =>
        getComputedStyle(element).getPropertyValue("--cuttle-color-on-surface"),
      );
    expect(own.trim()).not.toBe("#444444");
    await page.getByRole("button", { name: "Use readable colors" }).click();
    await expect.poll(() => check.textContent()).toContain("enough contrast");
    await page.close();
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
});

// It keeps a browser busy, so it runs after the others: they would run out of time beside it.
/** For each grid on a page: what is lost when its settings are saved as JSON, or nothing. */
const codeIn = (): string[] =>
  [...document.querySelectorAll("cuttle-data-grid")].map((grid) => {
    const lost: string[] = [];
    JSON.stringify(Reflect.get(grid, "uiSchema"), (key, value: unknown) => {
      const isPlain = value !== undefined && ["string", "number", "boolean"].includes(typeof value);
      const isObject = value !== null && Object.getPrototypeOf(value) === Object.prototype;
      if (!isPlain && !isObject && !Array.isArray(value)) lost.push(key);
      return value;
    });
    return lost.join();
  });

/** The web components that a grid on a page waits for. It shows a text instead, and no error. */
const missingIn = (): unknown[] =>
  [...document.querySelectorAll("cuttle-data-grid")]
    .flatMap((grid) =>
      ["cellWidgets", "headerWidgets", "filterMenus", "toolbarWidgets"].flatMap((name) => {
        const widgets: unknown = Reflect.get(grid, name);
        const tags: unknown[] = widgets instanceof Object ? Object.values(widgets) : [];
        return tags;
      }),
    )
    .filter((tag) => typeof tag === "string" && !customElements.get(tag));

describe("every example of every component", () => {
  it.concurrent.for(BROWSERS)(
    "shows without an error in the playground in %s",
    { timeout: 90_000 },
    async ([, type], { expect }) => {
      const browser = await type.launch();
      try {
        const { page } = await openIn(browser);
        const closed = page.locator("#components").getByRole("button", { expanded: false });
        while ((await closed.count()) > 0) await closed.first().click();
        const links = page.locator("#components").getByRole("link");
        const count = await links.count();
        expect(count).toBe(56);
        for (let index = 0; index < count; index++) {
          await links.nth(index).click();
          const article = page.locator("article:not([hidden])");
          // They start a few at a time, so one without a frame has not had its turn yet.
          await article.locator(".box").first().waitFor();
          const boxes = await article.locator(".box").count();
          await expect
            .poll(() => article.locator(".result iframe:not(.loading)").count(), { timeout: 8000 })
            .toBe(boxes);
          expect(await article.locator(".error:not([hidden])").allTextContents()).toEqual([]);
          await expect
            .poll(async () => {
              const missing = await Promise.all(
                page.frames().map((one) => one.evaluate(missingIn)),
              );
              return missing.flat();
            })
            .toEqual([]);
          if ((await links.nth(index).textContent())?.trim() !== "Data grid") continue;
          // The settings of the columns can be saved, so there is no code in them.
          const settings = await Promise.all(page.frames().map((frame) => frame.evaluate(codeIn)));
          expect(settings.flat().filter((one) => one === "")).not.toEqual([]);
          expect(settings.flat().filter(Boolean)).toEqual([]);
        }
      } finally {
        await browser.close();
      }
    },
  );
});
