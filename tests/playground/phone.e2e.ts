/** What only shows on a phone: the size of the text in a field, and the small app with its tab bar. */
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

import { devices, webkit } from "playwright";
import type { Browser, BrowserContextOptions, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { serve } from "../../scripts/serve.ts";

const THEMES = {
  "material-2": "material2",
  "material-3": "material3",
  bootstrap: "bootstrap",
  shadcn: "shadcn",
  fluent: "fluent",
  ios: "ios",
};
const FIELDS =
  "text-field textarea combobox date-picker time-picker date-time-picker date-range-picker color-picker data-grid".split(
    " ",
  );
const SIZES = ["small", "medium", "large"];

let [server, browser]: [Server | undefined, Browser | undefined] = [undefined, undefined];
beforeAll(async () => {
  server = await serve(new URL("../..", import.meta.url).pathname, 0);
  browser = await webkit.launch();
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

/** The size of the text in every field, with the name of the field. */
const textSizes = async (
  theme: keyof typeof THEMES,
  options: BrowserContextOptions,
): Promise<readonly (readonly [string, number])[]> => {
  if (!browser || !server) throw new Error("The browser has not started");
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  await page.goto(`${base}/demo/playground/reference.js`);
  const fields = FIELDS.flatMap((name) =>
    SIZES.map((size) => `<cuttle-${name} size="${size}" label="${name} ${size}"></cuttle-${name}>`),
  );
  await page.setContent(`${fields.join("")}
    <script type="module">
      import { setStyleTheme } from "${base}/dist/theme.js";
      import { ${THEMES[theme]} } from "${base}/dist/themes/${theme}.js";
      ${FIELDS.map((name) => `import "${base}/dist/${name}.js";`).join("\n")}
      setStyleTheme(${THEMES[theme]});
      for (const grid of document.querySelectorAll("cuttle-data-grid"))
        Object.assign(grid, { rows: [{ id: 1 }], toolbar: ["columns"] });
    </script>`);
  // Playwright also finds what is inside the components.
  const inputs = page.locator("input:not([type=file], [type=checkbox]), textarea");
  await expect
    .poll(() => inputs.count())
    .toBeGreaterThanOrEqual((FIELDS.length - 1) * SIZES.length);
  const sizes = await inputs.evaluateAll((all) =>
    all.map((one): [string, number] => {
      const { host } = one.getRootNode() as ShadowRoot;
      return [host.getAttribute("label") ?? "", parseFloat(getComputedStyle(one).fontSize)];
    }),
  );
  await context.close();
  return sizes;
};

describe.each(Object.keys(THEMES) as (keyof typeof THEMES)[])(
  "the text in a field in %s",
  (theme) => {
    it("is large enough on a phone, so that the page does not zoom", async () => {
      const sizes = await textSizes(theme, devices["iPhone 15"]);
      expect(sizes.filter(([, size]) => size < 16)).toEqual([]);
    });
  },
);

it("has the size of the framework with a mouse", async () => {
  const sizes = await textSizes("fluent", { viewport: { width: 1200, height: 800 } });
  expect(Object.fromEntries(sizes)).toMatchObject({
    "text-field small": 12,
    "text-field medium": 14,
    "text-field large": 16,
  });
});

describe.each(["ios", "material-3"])("the small app in %s", (theme) => {
  it("goes to its other pages, and shows a message above the tab bar", async () => {
    if (!browser || !server) throw new Error("The browser has not started");
    const context = await browser.newContext(devices["iPhone 15"]);
    const page = await context.newPage();
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    const { port } = server.address() as AddressInfo;
    await page.goto(`http://127.0.0.1:${port}/demo/phone/app.html?theme=${theme}&bottom=34`);
    const bar = page.locator("cuttle-tab-bar [part=list]");
    const topOf = async (locator: typeof bar): Promise<number> =>
      (await locator.boundingBox())?.y ?? NaN;

    // The last button of the page can be pressed, so it is not behind the bar.
    await page.locator("#cancel").scrollIntoViewIfNeeded();
    // The page still grows while its components load.
    await expect
      .poll(async () => {
        await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
        const last = await page.locator("#cancel").boundingBox();
        return (last?.y ?? NaN) + (last?.height ?? NaN) - (await topOf(bar));
      })
      .toBeLessThanOrEqual(0);

    await page.locator("#book").click();
    const message = page.locator("cuttle-toast");
    await message.waitFor();
    await page.waitForTimeout(600);
    const box = await message.boundingBox();
    expect((box?.y ?? NaN) + (box?.height ?? NaN)).toBeLessThan(await topOf(bar));

    const scrolled = await page.evaluate(() => scrollY);
    await page.locator("cuttle-tab-bar-item", { hasText: "Messages" }).tap();
    await page.getByRole("heading", { name: "Messages" }).waitFor();
    expect(await page.locator("cuttle-tab-bar-item[current]").innerText()).toContain("Messages");
    // Each page keeps its place.
    await page.locator("cuttle-tab-bar-item", { hasText: "Trips" }).tap();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(scrolled);
    expect(problems).toEqual([]);
    await context.close();
  });
});

/** A phone with one picker, that is open. */
const openOnPhone = async (name: string, value: string): Promise<Page> => {
  if (!browser || !server) throw new Error("The browser has not started");
  const context = await browser.newContext(devices["iPhone 15"]);
  const page = await context.newPage();
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  await page.goto(`${base}/demo/playground/reference.js`);
  await page.setContent(`<meta name="viewport" content="width=device-width" />
    <cuttle-${name} label="Starts" locale="en-GB" value="${value}"></cuttle-${name}>
    <script type="module">
      import { setStyleTheme } from "${base}/dist/theme.js";
      import { ios } from "${base}/dist/themes/ios.js";
      import "${base}/dist/${name}.js";
      setStyleTheme(ios);
    </script>`);
  await page.locator("[part=toggle]").tap();
  await page.locator("[part=time]").waitFor({ state: "attached" });
  return page;
};
const valueOf = (page: Page, name: string): Promise<unknown> =>
  page.locator(`cuttle-${name}`).evaluate((picker) => Reflect.get(picker, "value"));

describe("a time on a phone", () => {
  it("is chosen on wheels", async () => {
    const page = await openOnPhone("time-picker", "14:30");
    const wheels = page.locator("[data-view=wheels] [part=column]");
    expect(await wheels.count()).toBe(2);
    // Large enough for a finger.
    const height = await wheels
      .locator("[part~=cell-selected]")
      .first()
      .evaluate((cell) => (cell as HTMLElement).offsetHeight);
    expect(height).toBeGreaterThanOrEqual(44);
    await wheels.first().getByText("15", { exact: true }).tap();
    await expect.poll(() => valueOf(page, "time-picker")).toBe("15:30");
    await page.context().close();
  });
  it("has a tab of its own beside the days, and nothing is cut off", async () => {
    const page = await openOnPhone("date-time-picker", "2026-12-30T14:30");
    const seen = page.locator("[part=time]");
    expect(await seen.isVisible()).toBe(false);
    await page.locator("[part=tab]").last().tap();
    await expect.poll(() => seen.isVisible()).toBe(true);
    const popup = await page.locator("[part=popup]").evaluate((element) => {
      const { bottom, right } = element.getBoundingClientRect();
      const isWhole = element.scrollHeight <= element.clientHeight;
      return { isWhole, fits: bottom <= innerHeight && right <= innerWidth };
    });
    expect(popup).toEqual({ isWhole: true, fits: true });
    await seen.getByText("25", { exact: true }).tap();
    await expect.poll(() => valueOf(page, "date-time-picker")).toBe("2026-12-30T14:25");
    await page.context().close();
  });
});
