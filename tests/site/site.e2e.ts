import { chromium } from "playwright";
import type { Browser, Page, Request } from "playwright";
import { preview } from "vite";
import type { PreviewServer } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

let server: PreviewServer;
let browser: Browser;
let site: string;

beforeAll(async () => {
  server = await preview({
    base: "/cuttle-ui/",
    configFile: false,
    build: { outDir: "docs/.vitepress/dist" },
    // GitHub Pages allows every other site too, which the sandboxed examples need.
    preview: { host: "127.0.0.1", port: 4199, cors: { origin: "*" } },
  });
  site = server.resolvedUrls?.local[0] ?? "";
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
  await server.close();
});

interface Opened {
  readonly page: Page;
  /** Everything that went wrong on it. */
  readonly problems: string[];
  /** The files that have not arrived yet. Empty after half a second without any request. */
  readonly pending: () => string;
}
const open = async (path = ""): Promise<Opened> => {
  const page = await browser.newPage();
  page.setDefaultTimeout(10_000);
  const problems: string[] = [];
  const waiting = new Set<Request>();
  let last = Date.now();
  page.on("request", (request) => {
    waiting.add(request);
    last = Date.now();
  });
  const ended = (request: Request): void => {
    waiting.delete(request);
    last = Date.now();
  };
  page.on("requestfinished", ended);
  page.on("requestfailed", ended);
  // Not "networkidle": with many frames, the browser sometimes never reports it.
  const pending = (): string =>
    Date.now() - last < 500 ? "busy" : [...waiting].map((one) => one.url()).join("\n");
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("requestfailed", (request) => problems.push(`failed: ${request.url()}`));
  page.on("response", (response) => {
    // This server sends its start page for what it does not have, where GitHub sends an error.
    const type = response.headers()["content-type"] ?? "";
    const isPage = response.request().resourceType() === "document";
    if (response.status() >= 400 || (!isPage && type.includes("text/html")))
      problems.push(`${response.status()} ${type}: ${response.url()}`);
  });
  await page.goto(site + path);
  return { page, problems, pending };
};

it.each([
  ["light", "dark", "logo-wordmark-dark.svg"],
  ["dark", "light", "logo-wordmark.svg"],
] as const)("in a %s system with the site set to %s, shows %s", async (system, own, file) => {
  const page = await browser.newPage({ colorScheme: system });
  await page.addInitScript(
    (theme) => localStorage.setItem("vitepress-theme-appearance", theme),
    own,
  );
  await page.goto(site);
  const shown = page.locator(".VPNavBarTitle img:visible");
  expect(await shown.getAttribute("src")).toContain(file);
  expect(await shown.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(
    0,
  );
  await page.close();
});

it("leads from the start page to the playground, and back", async () => {
  const { page } = await open();
  await page.getByRole("link", { name: "Open the playground" }).click();
  await page.waitForURL("**/cuttle-ui/demo/playground/**");
  await page.locator(".box iframe:not(.loading)").first().waitFor();
  await page.getByRole("link", { name: "Cuttle", exact: true }).click();
  await page.getByRole("link", { name: "Open the playground" }).waitFor();
  await page.close();
});

it.concurrent.for(["material-2", "material-3", "bootstrap", "shadcn", "fluent", "ios"])(
  "has all files that the playground needs in %s, with the originals",
  async (theme, context) => {
    const { page, problems, pending } = await open(`demo/playground/index.html?theme=${theme}`);
    const box = page.locator(".box").first();
    await box
      .frameLocator(".result iframe:not(.loading)")
      .first()
      .locator("button")
      .first()
      .waitFor();
    await page.getByRole("checkbox", { name: "Show original" }).click();
    const original = box.frameLocator('iframe[title^="Original"]');
    await original.locator("button, md-filled-button").first().waitFor();
    await context.expect.poll(pending, { timeout: 10_000 }).toBe("");
    expect(problems.join("\n")).toBe("");
    await page.close();
  },
);

it.each(["getting-started", "frameworks", "custom-theme", "review"])(
  "has the guide %s",
  async (guide) => {
    const { page, problems } = await open(`${guide}.html`);
    await page.getByRole("heading", { level: 1 }).waitFor();
    expect(problems).toEqual([]);
    await page.close();
  },
);

it("leads from the guide about going from page to page to its small app", async () => {
  const { page, problems, pending } = await open("page-transitions.html");
  const link = page.getByRole("link", { name: "Try the three motions" });
  // The guide has the public address. Here the same page comes from this server.
  const [, path = ""] = (await link.getAttribute("href"))?.split("/cuttle-ui/") ?? [];
  // The guide loads other pages ahead, and leaving would cancel that.
  await expect.poll(pending, { timeout: 10_000 }).toBe("");
  await page.goto(`${site}${path}`);
  await page.locator(".trip").first().click();
  await page.getByRole("heading", { name: "A day in Reine" }).waitFor();
  expect(problems).toEqual([]);
  await page.close();
});

it("has the licenses of what it contains", async () => {
  const text = await (await fetch(`${site}licenses.txt`)).text();
  for (const name of [
    "Lit",
    "@codemirror/view",
    "@fluentui/react-components",
    "bootstrap",
    "framework7",
    "@fontsource/roboto",
  ])
    expect(text).toContain(name);
});

it("has the docs for AI, from llms.txt to the page of each component", async () => {
  const start = await (await fetch(new URL("llms.txt", site))).text();
  const links = [...start.matchAll(/\]\((ai\/[^)]+)\)/g)].map(([, link = ""]) => link);
  expect(links).toContain("ai/button.md");
  const pages = await Promise.all(
    links.map(async (link) => ({ link, text: await (await fetch(new URL(link, site))).text() })),
  );
  expect(pages.filter(({ text }) => !text.startsWith("# ")).map(({ link }) => link)).toEqual([]);
});
