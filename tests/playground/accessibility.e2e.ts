/** Looks at all components with axe, in every theme and color theme, and in high contrast mode. */
import { readFileSync } from "node:fs";
import type { Server } from "node:http";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import process from "node:process";

import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { serve } from "../../scripts/serve.ts";

const THEMES = {
  "material-2": "material2",
  "material-3": "material3",
  bootstrap: "bootstrap",
  shadcn: "shadcn",
  fluent: "fluent",
};
const COLORS = ["light", "dark", "vibrant"];
const MODULES =
  "accordion alert app-bar avatar badge breadcrumb button button-group calendar card checkbox chip date-picker dialog divider drawer file-field list menu nav pagination popover progress radio-group select skeleton slider switch table tabs text-field textarea time-picker toast toggle-group tooltip";
const INTENTS = ["neutral", "primary", "secondary", "success", "warning", "danger", "info"];
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const EVERYTHING = `
  ${INTENTS.map(
    (intent) => `
    ${["solid", "soft", "outline", "text"].map((variant) => `<cuttle-button intent="${intent}" variant="${variant}">${intent}</cuttle-button>`).join("")}
    ${["solid", "soft", "outline"].map((variant) => `<cuttle-badge intent="${intent}" variant="${variant}">${intent}</cuttle-badge>`).join("")}
    <cuttle-checkbox checked intent="${intent}">${intent}</cuttle-checkbox>
    <cuttle-switch checked intent="${intent}">${intent}</cuttle-switch>
    <cuttle-progress value="40" intent="${intent}" label="${intent}"></cuttle-progress>
    <cuttle-toast intent="${intent}" duration="0" closable>${intent}</cuttle-toast>
    <cuttle-alert intent="${intent}" closable><span slot="title">Title</span>${intent}</cuttle-alert>`,
  ).join("")}
  <cuttle-text-field label="Name" value="Ada" help="Help"></cuttle-text-field>
  <cuttle-text-field label="Empty" placeholder="Example"></cuttle-text-field>
  <cuttle-text-field label="Wrong" value="x" error="This is wrong"></cuttle-text-field>
  <cuttle-textarea label="Text" value="Some text"></cuttle-textarea>
  <cuttle-radio-group label="Size" value="a" help="Help">
    <cuttle-radio value="a">A</cuttle-radio><cuttle-radio value="b">B</cuttle-radio>
  </cuttle-radio-group>
  <cuttle-tabs label="Tabs">
    <cuttle-tab value="a">A</cuttle-tab><cuttle-tab value="b">B</cuttle-tab>
    <cuttle-tab-panel value="a">First</cuttle-tab-panel><cuttle-tab-panel value="b">Second</cuttle-tab-panel>
  </cuttle-tabs>
  <cuttle-card><span slot="title">Title</span><span slot="description">Description</span>Text</cuttle-card>
  <cuttle-tooltip content="More"><cuttle-button>Tooltip</cuttle-button></cuttle-tooltip>
  <cuttle-progress shape="circle" label="Loading"></cuttle-progress>
  <cuttle-select label="Fruit" value="a">
    <cuttle-option value="a">Apple</cuttle-option><cuttle-option value="b">Banana</cuttle-option>
  </cuttle-select>`;
const ICON = `<svg slot="start" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M4 4h16v16H4z" /></svg>`;
/** The components that show and order things. */
const CONTENT = `
  ${INTENTS.map(
    (intent) => `
    ${["solid", "soft", "outline"].map((variant) => `<cuttle-chip intent="${intent}" variant="${variant}" removable>${intent}</cuttle-chip>`).join("")}
    <cuttle-chip selectable selected intent="${intent}">${intent}</cuttle-chip>
    <cuttle-avatar name="Ada Lovelace" intent="${intent}"></cuttle-avatar>`,
  ).join("")}
  <cuttle-chip selectable>Fruit</cuttle-chip>
  <cuttle-divider>or</cuttle-divider><cuttle-avatar></cuttle-avatar><cuttle-skeleton></cuttle-skeleton>
  <cuttle-accordion>
    <cuttle-accordion-item open>${ICON}<span slot="title">Delivery</span>Text</cuttle-accordion-item>
    <cuttle-accordion-item><span slot="title">Returns</span>Text</cuttle-accordion-item>
  </cuttle-accordion>
  <cuttle-list>
    <cuttle-list-item>${ICON}Text<span slot="description">More</span></cuttle-list-item>
    <cuttle-list-item href="#a" selected>Link<span slot="description">More</span></cuttle-list-item>
    <cuttle-list-item interactive>Button</cuttle-list-item>
  </cuttle-list>
  <cuttle-table label="Cities" striped><table>
    <caption>Cities</caption>
    <thead><tr><th>City</th><th>People</th></tr></thead>
    <tbody><tr aria-selected="true"><td>Oslo</td><td>1</td></tr><tr><td>Bergen</td><td>2</td></tr></tbody>
  </table></cuttle-table>`;
/** The components to find the way with, and the newer controls. */
const CONTROLS = `
  <cuttle-app-bar><span slot="title">Notes</span>
    <cuttle-button variant="text">Mine</cuttle-button></cuttle-app-bar>
  <cuttle-app-bar intent="primary"><span slot="title">Notes</span>
    <cuttle-button slot="end" variant="text">Log in</cuttle-button></cuttle-app-bar>
  <cuttle-breadcrumb><cuttle-breadcrumb-item href="#a">Home</cuttle-breadcrumb-item>
    <cuttle-breadcrumb-item>Poetry</cuttle-breadcrumb-item></cuttle-breadcrumb>
  <cuttle-pagination page="5" pages="20"></cuttle-pagination>
  <cuttle-nav label="Main"><cuttle-nav-item href="#a" current>${ICON}Home</cuttle-nav-item>
    <cuttle-nav-group label="Settings"><cuttle-nav-item href="#b">Profile</cuttle-nav-item></cuttle-nav-group>
    <cuttle-nav-group label="More" collapsible open><cuttle-nav-item href="#c">Files</cuttle-nav-item></cuttle-nav-group>
  </cuttle-nav>
  <cuttle-button-group label="Text"><cuttle-button variant="outline">A</cuttle-button>
    <cuttle-button variant="outline">B</cuttle-button></cuttle-button-group>
  <cuttle-toggle-group label="Dates" value="a" help="Help"><cuttle-toggle value="a">Day</cuttle-toggle>
    <cuttle-toggle value="b">Week</cuttle-toggle></cuttle-toggle-group>
  <cuttle-slider label="Distance" value="40" unit="kilometer" show-value help="Help"></cuttle-slider>
  <cuttle-slider label="Price" value="20" end="60" error="Too much"></cuttle-slider>
  <cuttle-file-field label="Picture" help="Help"></cuttle-file-field>
  <cuttle-date-picker label="Departure" value="2026-12-24"></cuttle-date-picker>
  <cuttle-date-picker label="Return" error="This is wrong"></cuttle-date-picker>
  <cuttle-time-picker label="Alarm" value="14:30"></cuttle-time-picker>
  <cuttle-calendar value="2026-12-24" min="2026-12-05"></cuttle-calendar>`;
const POPOVER = `<cuttle-popover open><cuttle-button slot="trigger">More</cuttle-button>
  <span slot="title">Title</span>Text <cuttle-button intent="primary">Save</cuttle-button></cuttle-popover>`;
const DRAWER = `<cuttle-drawer open closable><span slot="title">Title</span>
  <span slot="description">Description</span><cuttle-nav label="Main">
    <cuttle-nav-item href="#a" current>Home</cuttle-nav-item><cuttle-nav-item href="#b">Mail</cuttle-nav-item>
  </cuttle-nav><cuttle-button slot="actions" intent="primary">Save</cuttle-button></cuttle-drawer>`;
const DATES = `<cuttle-date-picker label="Day" value="2026-12-24" min="2026-12-05"></cuttle-date-picker>`;
const TIMES = `<cuttle-time-picker label="Time" value="14:30" locale="en-US"></cuttle-time-picker>`;
const MENU = `<cuttle-menu open><cuttle-button slot="trigger">Edit</cuttle-button>
  <cuttle-menu-group label="Group"><cuttle-menu-item type="checkbox" checked>Grid</cuttle-menu-item></cuttle-menu-group>
  <cuttle-menu-divider></cuttle-menu-divider>
  <cuttle-menu-item intent="danger">Delete</cuttle-menu-item></cuttle-menu>`;
const DIALOG = `<cuttle-dialog open closable><span slot="title">Title</span>
  <span slot="description">Description</span>Text
  <cuttle-button slot="actions" intent="primary">Save</cuttle-button></cuttle-dialog>`;

let server: Server;
let browser: Browser;
beforeAll(async () => {
  server = await serve(join(import.meta.dirname, "../.."), 0);
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
  server.close();
});

const show = async (
  html: string,
  { theme, color = "light", forced = false }: { theme: string; color?: string; forced?: boolean },
): Promise<Page> => {
  const page = await browser.newPage({ viewport: { width: 800, height: 1600 } });
  await page.emulateMedia({
    reducedMotion: "reduce",
    forcedColors: forced ? "active" : "none",
  });
  const name = THEMES[theme as keyof typeof THEMES];
  const body = `<!doctype html><html lang="en" data-cuttle-color="${color}"><title>Test</title>
    <style>body { background: var(--cuttle-color-surface); color: var(--cuttle-color-on-surface); }</style>
    <script type="importmap">{ "imports": { "cuttle-ui/": "/dist/" } }</script>
    <script type="module">
      import { setStyleTheme } from "cuttle-ui/theme.js";
      import { ${name} } from "cuttle-ui/themes/${theme}.js";
      ${MODULES.split(" ")
        .map((module) => `import "cuttle-ui/${module}.js";`)
        .join("\n")}
      setStyleTheme(${name});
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

/** What axe finds, as short lines. */
const problems = async (page: Page): Promise<readonly string[]> => {
  await page.evaluate(AXE);
  return page.evaluate(async () => {
    const { axe } = window as unknown as {
      axe: {
        run: (options: object) => Promise<{
          violations: { id: string; nodes: { target: unknown[]; failureSummary: string }[] }[];
        }>;
      };
    };
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    // axe does not see the roles that our items have without an attribute. The test below does.
    const rules = { "aria-required-children": { enabled: false } };
    const { violations } = await axe.run({ runOnly: tags, rules });
    return violations.flatMap(({ id, nodes }) =>
      nodes.map(({ target, failureSummary }) => `${id}: ${target.join(" ")} ${failureSummary}`),
    );
  });
};

describe.concurrent.each(
  Object.keys(THEMES).flatMap((theme) => COLORS.map((color) => [theme, color] as const)),
)("axe in %s, %s", (theme, color) => {
  it.each([
    ["everything", EVERYTHING],
    ["an open menu", MENU],
    ["an open dialog", DIALOG],
    ["the content", CONTENT],
    ["the controls", CONTROLS],
    ["an open popover", POPOVER],
    ["an open drawer", DRAWER],
    ["open days", DATES],
    ["open times", TIMES],
  ])("finds nothing wrong with %s", async (_, html) => {
    const page = await show(html, { theme, color });
    if (html === DATES || html === TIMES) await page.locator("[part=toggle]").click();
    const found = await problems(page);
    await page.close();
    if (found.length > 0) throw new Error(found.slice(0, 12).join("\n"));
  });
});

interface AxNode {
  readonly nodeId: string;
  readonly parentId?: string;
  readonly ignored: boolean;
  readonly role?: { readonly value: string };
  readonly name?: { readonly value: string };
}
/** What the browser tells a screen reader: the items of a list, with their names. */
const itemsOf = async (page: Page, list: string): Promise<readonly string[]> => {
  const session = await page.context().newCDPSession(page);
  const { nodes } = (await session.send("Accessibility.getFullAXTree")) as unknown as {
    nodes: readonly AxNode[];
  };
  const byId = new Map(nodes.map((node) => [node.nodeId, node]));
  const listOf = (node: AxNode): AxNode | undefined => {
    let parent = byId.get(node.parentId ?? "");
    while (parent && (parent.ignored || ["none", "generic"].includes(parent.role?.value ?? "")))
      parent = byId.get(parent.parentId ?? "");
    return parent;
  };
  return nodes
    .filter((node) => !node.ignored && listOf(node)?.role?.value === list)
    .map(({ role, name }) => `${role?.value} ${name?.value}`);
};

describe("what a screen reader gets", () => {
  it.each([
    ["tablist", EVERYTHING, ["tab A", "tab B"]],
    ["group", MENU, ["menuitemcheckbox Grid"]],
    ["menu", MENU, ["group Group", "separator ", "menuitem Delete"]],
    [
      "listbox",
      `<cuttle-select label="Fruit"><cuttle-option value="a">Apple</cuttle-option></cuttle-select>`,
      ["option Apple"],
    ],
    [
      "list",
      "<cuttle-list><cuttle-list-item>A</cuttle-list-item><cuttle-list-item>B</cuttle-list-item></cuttle-list>",
      ["listitem ", "listitem "],
    ],
  ])("has the items in the %s", async (list, html, items) => {
    const page = await show(html, { theme: "material-2" });
    if (list === "listbox") await page.getByRole("combobox").click();
    expect(await itemsOf(page, list)).toEqual(items);
    await page.close();
  });
});

/** Pairs that have to look different, whatever the colors. */
const PAIRS = {
  "a checkbox": [
    "<cuttle-checkbox></cuttle-checkbox>",
    "<cuttle-checkbox checked></cuttle-checkbox>",
  ],
  "a checkbox with some": [
    "<cuttle-checkbox indeterminate></cuttle-checkbox>",
    "<cuttle-checkbox checked></cuttle-checkbox>",
  ],
  "a switch": ["<cuttle-switch></cuttle-switch>", "<cuttle-switch checked></cuttle-switch>"],
  "a radio button": [
    `<cuttle-radio-group aria-label="A" value="b"><cuttle-radio value="a"></cuttle-radio></cuttle-radio-group>`,
    `<cuttle-radio-group aria-label="A" value="a"><cuttle-radio value="a"></cuttle-radio></cuttle-radio-group>`,
  ],
  "a progress bar": [
    `<cuttle-progress value="20" label="A"></cuttle-progress>`,
    `<cuttle-progress value="80" label="A"></cuttle-progress>`,
  ],
  "a progress circle": [
    `<cuttle-progress shape="circle" value="20" label="A"></cuttle-progress>`,
    `<cuttle-progress shape="circle" value="80" label="A"></cuttle-progress>`,
  ],
  "a wrong field": [
    `<cuttle-text-field aria-label="A"></cuttle-text-field>`,
    `<cuttle-text-field aria-label="A" error=" "></cuttle-text-field>`,
  ],
  "a disabled button": [
    "<cuttle-button>A</cuttle-button>",
    "<cuttle-button disabled>A</cuttle-button>",
  ],
  "the chosen tab": [
    `<cuttle-tabs value="a"><cuttle-tab value="a">A</cuttle-tab><cuttle-tab value="b">A</cuttle-tab></cuttle-tabs>`,
    `<cuttle-tabs value="b"><cuttle-tab value="a">A</cuttle-tab><cuttle-tab value="b">A</cuttle-tab></cuttle-tabs>`,
  ],
  "a card": ["<div>A</div>", "<cuttle-card>A</cuttle-card>"],
  "a badge": ["<span>A</span>", "<cuttle-badge>A</cuttle-badge>"],
  "a chosen chip": [
    "<cuttle-chip selectable>A</cuttle-chip>",
    "<cuttle-chip selectable selected>A</cuttle-chip>",
  ],
  "a chosen toggle": [
    `<cuttle-toggle-group value="a"><cuttle-toggle value="a">A</cuttle-toggle><cuttle-toggle value="b">A</cuttle-toggle></cuttle-toggle-group>`,
    `<cuttle-toggle-group value="b"><cuttle-toggle value="a">A</cuttle-toggle><cuttle-toggle value="b">A</cuttle-toggle></cuttle-toggle-group>`,
  ],
  "a slider": [
    `<cuttle-slider aria-label="A" value="20"></cuttle-slider>`,
    `<cuttle-slider aria-label="A" value="80"></cuttle-slider>`,
  ],
  "a chosen row": [
    `<cuttle-list-item href="#a">A</cuttle-list-item>`,
    `<cuttle-list-item href="#a" selected>A</cuttle-list-item>`,
  ],
  "where we are": [
    `<cuttle-nav-item href="#a">A</cuttle-nav-item>`,
    `<cuttle-nav-item href="#a" current>A</cuttle-nav-item>`,
  ],
  "the current page": [
    `<cuttle-pagination page="2" pages="3"></cuttle-pagination>`,
    `<cuttle-pagination page="3" pages="4"></cuttle-pagination>`,
  ],
  "a skeleton": ["<div></div>", "<cuttle-skeleton></cuttle-skeleton>"],
  "a divider": ["<div></div>", "<cuttle-divider></cuttle-divider>"],
  "an avatar": ["<span>A</span>", `<cuttle-avatar name="A"></cuttle-avatar>`],
  "a chosen table row": [
    "<cuttle-table><table><tr><td>A</td></tr></table></cuttle-table>",
    `<cuttle-table><table><tr aria-selected="true"><td>A</td></tr></table></cuttle-table>`,
  ],
  "an alert": ["<div>A</div>", "<cuttle-alert>A</cuttle-alert>"],
} as const;

describe.concurrent.each(Object.keys(THEMES))("high contrast mode in %s", (theme) => {
  it("still shows every state", async ({ expect: check }) => {
    const all = Object.values(PAIRS).flat();
    const style = `position: absolute; width: 200px; height: 60px; overflow: hidden;`;
    const page = await show(
      all
        .map(
          (html, i) =>
            `<div style="${style} left: ${(i % 2) * 220}px; top: ${Math.floor(i / 2) * 66}px">${html}</div>`,
        )
        .join(""),
      { theme, forced: true },
    );
    const same: string[] = [];
    for (const [index, name] of Object.keys(PAIRS).entries()) {
      const pictures = [0, 220].map((x) =>
        page.screenshot({ clip: { x, y: index * 66, width: 200, height: 60 } }),
      );
      const [first, second] = await Promise.all(pictures);
      if (first && second?.equals(first)) same.push(name);
    }
    if (process.env["PICTURES"]) await page.screenshot({ path: `test-results/hc-${theme}.png` });
    check(same).toEqual([]);
    await page.close();
  });

  it("shows the keyboard focus on every control", async ({ expect: check }) => {
    const page = await show(EVERYTHING + CONTROLS + CONTENT, { theme, forced: true });
    const missing = await page.evaluate(async () => {
      const names =
        "button checkbox switch text-field textarea select tab toggle slider file-field date-picker time-picker calendar pagination breadcrumb-item nav-item accordion-item chip[selectable] list-item[href]".split(
          " ",
        );
      const without: string[] = [];
      for (const name of names) {
        const host = document.querySelector<HTMLElement>(`cuttle-${name}`);
        host?.focus();
        await (host as unknown as { updateComplete: Promise<unknown> }).updateComplete;
        const parts = [host, ...(host?.shadowRoot?.querySelectorAll("*") ?? [])];
        const outlined = parts.some((part) => {
          const { outlineStyle, outlineWidth } = getComputedStyle(part as Element);
          return outlineStyle !== "none" && Number.parseFloat(outlineWidth) >= 2;
        });
        if (!outlined) without.push(name);
      }
      return without;
    });
    check(missing).toEqual([]);
    await page.close();
  });
});
