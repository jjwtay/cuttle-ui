/** Looks at all components with axe, in every theme and color theme, and in high contrast mode. */
import { readFileSync } from "node:fs";
import type { Server } from "node:http";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import process from "node:process";

import { chromium } from "playwright";
import type { Browser, Locator, Page } from "playwright";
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
const COLORS = ["light", "dark", "vibrant"];
const MODULES =
  "accordion alert app-bar avatar badge breadcrumb button button-group calendar card checkbox chip combobox data-grid date-picker date-range-picker date-time-picker dialog divider drawer file-field list menu nav pagination player popover progress radio-group ribbon select skeleton slider switch tab-bar table tabs text-field textarea time-picker toast toggle-group toolbar tooltip tree";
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
const GRID = `<cuttle-data-grid label="People" striped style="height: 200px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid"), {
      rows: [{ id: 1, name: "Ada", age: 36 }, { id: 2, name: "Bo", age: 41 }],
      schema: { properties: { age: { type: "integer", description: "In years" } } },
      uiSchema: { name: { rowHeader: true } },
    });
  </script>
  <cuttle-data-grid label="Nobody" style="height: 200px"></cuttle-data-grid>`;
const CHOICE = `<cuttle-data-grid label="Tasks" choose="several" style="height: 200px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid[choose]"), {
      rows: [{ id: 1, name: "Ada", age: 36 }, { id: 2, name: "Bo", age: 41 }, { name: "Cy", age: 2 }],
      values: [1],
      state: { sort: { name: 1, age: -1 }, filters: { id: { $ne: 99 } } },
      uiSchema: { id: { pinned: "start", width: 80 } },
    });
  </script>`;
const FILTER = `<cuttle-data-grid label="Tasks" style="height: 200px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid"), {
      rows: [{ name: "Ada", age: 36 }, { name: "Bo", age: null }],
      state: { filters: { age: { $gte: 1, $lte: 40 } } },
    });
  </script>`;
const TOOLBAR = (
  tool: string,
): string => `<cuttle-data-grid label="Tasks" choose="several" style="height: 300px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid"), {
      rows: [{ id: 1, name: "Ada", age: 36 }, { id: 2, name: "Bo", age: 7 }, { id: 3, name: "Cy", age: 9 }],
      toolbar: ["count", "columns", "export", "filters"],
      pageSizes: [2, 10],
      values: [1],
      state: { visible: { age: false }, filters: { age: { $gte: 1 }, id: { $lt: 9 } } },
    });
    document.documentElement.dataset.tool = "${tool}";
  </script>`;
const SERVER = `<cuttle-data-grid server error="No connection" label="Tasks" choose="several" style="height: 300px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid"), { rows: [{ id: 1, name: "Ada" }], total: 9 });
  </script>`;
const [COLUMNS, EXPORT] = [TOOLBAR("columns"), TOOLBAR("export")];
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
  <cuttle-toolbar side="top" label="Text"><cuttle-button variant="text">Bold</cuttle-button>
    <cuttle-divider></cuttle-divider><cuttle-button variant="text" active>Italic</cuttle-button></cuttle-toolbar>
  <cuttle-toolbar label="Tools" size="small"><cuttle-button variant="text" icon-only aria-label="Add">${ICON}</cuttle-button>
    <cuttle-toggle-group aria-label="Mode" value="a"><cuttle-toggle value="a">A</cuttle-toggle><cuttle-toggle value="b">B</cuttle-toggle></cuttle-toggle-group>
    <cuttle-menu><cuttle-button slot="trigger" variant="text">More</cuttle-button><cuttle-menu-item>One</cuttle-menu-item></cuttle-menu>
    <cuttle-button slot="end" variant="text">Help</cuttle-button></cuttle-toolbar>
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
  <cuttle-tree label="Files" value="a" guides>
    <cuttle-tree-item value="a" open>${ICON}Images<cuttle-badge slot="end">3</cuttle-badge>
      <cuttle-tree-item value="b">logo.svg</cuttle-tree-item></cuttle-tree-item>
    <cuttle-tree-item value="c" disabled>System</cuttle-tree-item></cuttle-tree>
  <cuttle-tree label="Colors" multiple>
    <cuttle-tree-item open>All<cuttle-tree-item selected>Red</cuttle-tree-item><cuttle-tree-item>Blue</cuttle-tree-item></cuttle-tree-item>
    <cuttle-tree-item disabled selected>Green</cuttle-tree-item></cuttle-tree>
  <cuttle-tree label="Projects"><cuttle-tree-item lazy open>Notes</cuttle-tree-item>
    <cuttle-tree-item lazy open error="No connection">Archive</cuttle-tree-item></cuttle-tree>
  <cuttle-button-group label="Text"><cuttle-button variant="outline">A</cuttle-button>
    <cuttle-button variant="outline">B</cuttle-button></cuttle-button-group>
  <cuttle-toggle-group label="Dates" value="a" help="Help"><cuttle-toggle value="a">Day</cuttle-toggle>
    <cuttle-toggle value="b">Week</cuttle-toggle></cuttle-toggle-group>
  <cuttle-combobox label="Fruit" value="a" clearable><cuttle-option value="a">Apple</cuttle-option></cuttle-combobox>
  <cuttle-combobox label="Fruits" multiple><cuttle-option value="a" selected>Apple</cuttle-option>
    <cuttle-option value="b" selected>Banana</cuttle-option></cuttle-combobox>
  <cuttle-slider label="Distance" value="40" unit="kilometer" show-value help="Help"></cuttle-slider>
  <cuttle-slider label="Price" value="20" end="60" error="Too much"></cuttle-slider>
  <cuttle-file-field label="Picture" help="Help"></cuttle-file-field>
  <cuttle-date-picker label="Departure" value="2026-12-24"></cuttle-date-picker>
  <cuttle-date-picker label="Return" error="This is wrong"></cuttle-date-picker>
  <cuttle-date-range-picker label="Holiday" value="2026-12-24" end="2027-01-03"></cuttle-date-range-picker>
  <cuttle-time-picker label="Alarm" value="14:30"></cuttle-time-picker>
  <cuttle-date-time-picker label="Starts" value="2026-12-30T14:30"></cuttle-date-time-picker>
  <cuttle-calendar value="2026-12-24" min="2026-12-05"></cuttle-calendar>
  ${GRID}${CHOICE}`;
const POPOVER = `<cuttle-popover open><cuttle-button slot="trigger">More</cuttle-button>
  <span slot="title">Title</span>Text <cuttle-button intent="primary">Save</cuttle-button></cuttle-popover>`;
const DRAWER = `<cuttle-drawer open closable><span slot="title">Title</span>
  <span slot="description">Description</span><cuttle-nav label="Main">
    <cuttle-nav-item href="#a" current>Home</cuttle-nav-item><cuttle-nav-item href="#b">Mail</cuttle-nav-item>
  </cuttle-nav><cuttle-button slot="actions" intent="primary">Save</cuttle-button></cuttle-drawer>`;
const TAB_BAR = `<p>Text</p><cuttle-tab-bar label="My app">
  <cuttle-tab-bar-item href="#a" current>${ICON}Home</cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="#b">${ICON}Mail<cuttle-badge slot="end" size="small" intent="danger" aria-label="3 new">3</cuttle-badge></cuttle-tab-bar-item>
  <cuttle-tab-bar-item>${ICON}Me<cuttle-badge slot="end" intent="danger" aria-label="New"></cuttle-badge></cuttle-tab-bar-item>
  <cuttle-tab-bar-item disabled>${ICON}Later</cuttle-tab-bar-item></cuttle-tab-bar>`;
const DATES = `<cuttle-date-picker label="Day" value="2026-12-24" min="2026-12-05"></cuttle-date-picker>`;
const PERIOD = `<cuttle-date-range-picker label="Holiday" value="2026-12-24" end="2027-01-03" min="2026-12-05">
  <cuttle-date-shortcut value="2026-12-24" end="2027-01-03">Christmas</cuttle-date-shortcut>
  <cuttle-date-shortcut value="0" end="6">A week</cuttle-date-shortcut></cuttle-date-range-picker>`;
const TIMES = `<cuttle-time-picker label="Time" value="14:30" locale="en-US"></cuttle-time-picker>`;
const DATE_TIMES = `<cuttle-date-time-picker label="Starts" value="2026-12-30T14:30:15" min="2026-12-05T10:00" locale="en-US" seconds></cuttle-date-time-picker>`;
/** Ribbons: with everything in it, in one line, and with a title above only the tabs. */
const RIBBON_TABS = `<cuttle-menu slot="start"><cuttle-button slot="trigger" intent="primary">File</cuttle-button>
    <cuttle-menu-item>New</cuttle-menu-item></cuttle-menu><span slot="title">Report</span>
  <cuttle-button slot="quick" variant="text" icon-only aria-label="Save">${ICON}</cuttle-button>
  <cuttle-button slot="end" intent="primary">Share</cuttle-button>
  <cuttle-ribbon-tab label="Home">
    <cuttle-ribbon-group label="Data">
      <cuttle-ribbon-item large>${ICON}Refresh</cuttle-ribbon-item>
      <cuttle-ribbon-item active description="Ctrl + F">${ICON}Filter</cuttle-ribbon-item>
      <cuttle-ribbon-item disabled>${ICON}Sort</cuttle-ribbon-item>
      <cuttle-menu><cuttle-ribbon-item slot="trigger">${ICON}Group</cuttle-ribbon-item>
        <cuttle-menu-item>By day</cuttle-menu-item></cuttle-menu></cuttle-ribbon-group>
    <cuttle-ribbon-group label="Text" more-label="All about the text">
      <div><cuttle-select aria-label="Font" value="a"><cuttle-option value="a">Inter</cuttle-option></cuttle-select>
        <cuttle-text-field aria-label="Size" value="14"></cuttle-text-field></div>
      <div><cuttle-ribbon-item aria-label="Bold" active>${ICON}</cuttle-ribbon-item>
        <cuttle-ribbon-item aria-label="Italic">${ICON}</cuttle-ribbon-item></div></cuttle-ribbon-group>
  </cuttle-ribbon-tab>
  <cuttle-ribbon-tab label="View" disabled></cuttle-ribbon-tab>
  <cuttle-ribbon-tab label="Chart" context></cuttle-ribbon-tab>`;
const RIBBON = ["", 'layout="line"', 'layout="tabs" title-above']
  .map(
    (more, place) =>
      `<cuttle-ribbon label="Ribbon ${place}" ${more}>${RIBBON_TABS}</cuttle-ribbon>`,
  )
  .join("");
/** Players: closed, skinny, waiting, and open with everything in it. */
const PLAYER = `
  <cuttle-player></cuttle-player>
  <cuttle-player size="small" label="Skinny"><cuttle-button slot="end" variant="text">Report</cuttle-button></cuttle-player>
  <cuttle-player label="Waiting" waiting loop></cuttle-player>
  <cuttle-player label="Open" open>
    <cuttle-menu slot="tools"><cuttle-button slot="trigger" variant="outline" size="small">Stations</cuttle-button>
      <cuttle-menu-item type="radio" checked>All</cuttle-menu-item></cuttle-menu>
    <cuttle-switch slot="content">Compare</cuttle-switch></cuttle-player>
  <script>
    const [min, hour] = [Date.parse("2026-12-29T00:00Z"), 3600000];
    for (const one of document.querySelectorAll("cuttle-player"))
      Object.assign(one, {
        min, max: min + 24 * hour, start: min + 4 * hour, end: min + 20 * hour, time: min + 9 * hour,
        timeZone: "UTC", locale: "en-US", spans: [0, hour], bars: [3, 9, 4, 7, 2, 8],
        marks: ["neutral", "primary", "secondary", "success", "warning", "danger", "info"].map(
          (intent, index) => ({ time: min + (2 + index * 3) * hour, label: intent, intent })),
      });
  </script>`;
const COMBOBOX = `<cuttle-combobox label="Fruit" multiple clearable>
  <cuttle-option value="a" selected>Apple</cuttle-option><cuttle-option value="b">Banana</cuttle-option>
  <cuttle-option value="c">Cherry</cuttle-option></cuttle-combobox>`;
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
  {
    theme,
    color = "light",
    forced = false,
    spacing = 1,
  }: { theme: string; color?: string; forced?: boolean; spacing?: number },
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
    // axe wants the text of the rows in a row in its name too. A screen reader gets those by
    // themselves, and the test of the tree below checks the names.
    return violations.flatMap(({ id, nodes }) =>
      nodes
        .filter(
          ({ target }) =>
            id !== "label-content-name-mismatch" ||
            !/(?:^|[ >])cuttle-tree-item[^ >]*$/.test(String(target.at(-1))),
        )
        .map(({ target, failureSummary }) => `${id}: ${target.join(" ")} ${failureSummary}`),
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
    ["open days and times", DATE_TIMES],
    ["the player", PLAYER],
    ["the player on a phone", PLAYER],
    ["the ribbon", RIBBON],
    ["the ribbon on a phone", RIBBON],
    ["an open period", PERIOD],
    ["an open combobox", COMBOBOX],
    ["an open filter", FILTER],
    ["a grid whose server failed", SERVER],
    ["a grid that is loading", SERVER.replace('error="No connection"', "")],
    ["the columns of a grid", COLUMNS],
    ["the export of a grid", EXPORT],
    ["a tab bar", TAB_BAR],
    ["a tab bar on a phone", TAB_BAR],
  ])("finds nothing wrong with %s", async (name, html) => {
    const page = await show(html, { theme, color });
    if (name.endsWith("on a phone")) {
      await page.setViewportSize({ width: 390, height: 700 });
      await page.waitForTimeout(400);
    }
    if (html === COMBOBOX) {
      await page.locator("#input").click();
      await page.keyboard.press("ArrowDown");
    }
    if (html === COLUMNS || html === EXPORT) {
      await page.locator("cuttle-grid-pages cuttle-pagination").waitFor();
      const tool = html === COLUMNS ? "cuttle-grid-columns" : "cuttle-grid-export";
      await page.locator(`${tool} cuttle-button[slot=trigger]`).click();
      await page.waitForTimeout(400);
    }
    if (html === FILTER) {
      await page.locator("cuttle-grid-header [data-filtered] [part=filter]").click();
      await page.locator("cuttle-grid-filter cuttle-text-field").nth(1).waitFor();
      await page.waitForTimeout(400);
    }
    if ([DATES, TIMES, DATE_TIMES, PERIOD].includes(html))
      await page.locator("[part=toggle]").click();
    const found = await problems(page);
    await page.close();
    if (found.length > 0) throw new Error(found.slice(0, 12).join("\n"));
  });
});

/** The colors of a button as they are now, as `red green blue`. */
const colorsOf = (button: Locator): Promise<readonly [fill: string, text: string]> =>
  button.evaluate((element) => {
    // Drawn on the page, so that what can be seen through is included.
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("No canvas");
    const style = getComputedStyle(element);
    const draw = (...colors: readonly string[]): string => {
      for (const color of colors) {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
      }
      return context.getImageData(0, 0, 1, 1).data.slice(0, 3).join(" ");
    };
    const page = getComputedStyle(document.body).backgroundColor;
    return [
      draw(page, style.backgroundColor),
      draw(page, style.backgroundColor, style.color),
    ] as const;
  });
const channels = (color: string): number[] => color.split(" ").map(Number);
/** How light a color is, from 0 to 1. */
const light = (color: string): number => {
  const [red = 0, green = 0, blue = 0] = channels(color).map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrast = (a: string, b: string): number => {
  const [low = 0, high = 0] = [light(a), light(b)].toSorted((one, other) => one - other);
  return (high + 0.05) / (low + 0.05);
};
/** How far two colors are from each other, from 0 to 441. */
const distance = (a: string, b: string): number => {
  const other = channels(b);
  return Math.hypot(...channels(a).map((value, index) => value - (other[index] ?? 0)));
};

describe.concurrent.each(
  Object.keys(THEMES).flatMap((theme) => COLORS.map((color) => [theme, color] as const)),
)("a pressed button in %s, %s", (theme, color) => {
  it("looks different at once, and can still be read", async ({ expect: check }) => {
    const variants = ["solid", "soft", "outline", "text"];
    const kinds = INTENTS.flatMap((intent) => variants.map((variant) => `${intent} ${variant}`));
    const html = kinds.map((kind) => {
      const [intent, variant] = kind.split(" ");
      return `<cuttle-button intent="${intent}" variant="${variant}">Save</cuttle-button>`;
    });
    const page = await show(html.join(" "), { theme, color });
    // With motion, because a press must not wait for it.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const found: string[] = [];
    for (const [index, kind] of kinds.entries()) {
      const button = page.locator("cuttle-button button").nth(index);
      const [rest] = await colorsOf(button);
      await button.hover();
      await button.evaluate((one) =>
        Promise.all(one.getAnimations().map((animation) => animation.finished)),
      );
      const [hover] = await colorsOf(button);
      await page.mouse.down();
      const [fill, text] = await colorsOf(button);
      await page.mouse.up();
      const change = [distance(fill, rest), distance(fill, hover)].map(Math.round);
      if ((change[0] ?? 0) < 20 || (change[1] ?? 0) < 8)
        found.push(`${kind}: ${change[0]} from rest, ${change[1]} from hover`);
      if (contrast(fill, text) < 4.5)
        found.push(`${kind}: contrast ${contrast(fill, text).toFixed(2)}`);
    }
    await page.close();
    check(found).toEqual([]);
  });
});

it.concurrent.each(
  Object.keys(THEMES).flatMap((theme) => COLORS.map((color) => [theme, color] as const)),
)("an active button in %s, %s looks like a pressed one", async (theme, color) => {
  const kinds = INTENTS.flatMap((intent) =>
    ["solid", "soft", "outline", "text"].map(
      (variant) => `intent="${intent}" variant="${variant}"`,
    ),
  );
  const html = kinds.map(
    (kind) =>
      `<cuttle-button ${kind}>Save</cuttle-button><cuttle-button ${kind} active>Save</cuttle-button>`,
  );
  const page = await show(html.join(" "), { theme, color });
  const found: string[] = [];
  for (const [index, kind] of kinds.entries()) {
    const button = page.locator("cuttle-button button").nth(index * 2);
    const active = page.locator("cuttle-button button").nth(index * 2 + 1);
    const [rest] = await colorsOf(button);
    const [fill, text] = await colorsOf(active);
    await button.hover();
    await page.mouse.down();
    const [pressed] = await colorsOf(button);
    await page.mouse.up();
    if (distance(fill, pressed) > 1) found.push(`${kind}: not like a pressed one`);
    if (distance(fill, rest) < 20) found.push(`${kind}: ${distance(fill, rest)} from rest`);
    if (contrast(fill, text) < 4.5) found.push(`${kind}: contrast ${contrast(fill, text)}`);
  }
  await page.close();
  expect(found).toEqual([]);
});

it.concurrent.each(Object.keys(THEMES))(
  "what else is pressed like a button shows it in %s",
  async (theme) => {
    const page = await show(
      `<cuttle-toggle-group label="View"><cuttle-toggle>List</cuttle-toggle></cuttle-toggle-group>
      <cuttle-pagination pages="3"></cuttle-pagination>
      <cuttle-calendar value="2026-12-24"></cuttle-calendar>
      <cuttle-chip removable>Chip</cuttle-chip>
      <cuttle-tree><cuttle-tree-item lazy open error="No">Row</cuttle-tree-item></cuttle-tree>
      <cuttle-alert closable>Text</cuttle-alert>${CHOICE}
      <cuttle-data-grid id="failed" server error="No" style="height: 90px"></cuttle-data-grid>`,
      { theme, color: "light" },
    );
    for (const selector of [
      "cuttle-toggle [part=base]",
      "cuttle-pagination [part=page] >> nth=1",
      "cuttle-calendar [part=day] >> nth=9",
      "cuttle-calendar [part~=step] >> nth=0",
      "cuttle-chip [part=remove]",
      "cuttle-tree-item [part=row]",
      "cuttle-tree-item [part=retry]",
      "cuttle-alert [part=close]",
      // The first one is so narrow that the button of its filter is in the middle.
      "cuttle-data-grid [data-sortable] >> nth=1",
      "cuttle-data-grid [part=checkbox] >> nth=1",
      "cuttle-grid-header [data-filtered] [part=filter]",
      "#failed [part=retry]",
    ]) {
      const part = page.locator(selector);
      const shadow = (): Promise<string> =>
        part.evaluate((element) => getComputedStyle(element).boxShadow);
      await part.hover();
      const before = await shadow();
      await page.mouse.down();
      expect(await shadow(), selector).toContain("inset");
      expect(await shadow(), selector).not.toBe(before);
      // Lets go elsewhere, so that nothing is chosen or closed.
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
    await page.close();
  },
);

it.concurrent.each(Object.keys(THEMES))(
  "a pressed tab of a tab bar shows it in %s",
  async (theme) => {
    const page = await show(TAB_BAR, { theme });
    const tab = page.locator("cuttle-tab-bar-item").nth(1);
    const shadow = (): Promise<string> =>
      tab.locator("[part=effects]").evaluate((element) => getComputedStyle(element).boxShadow);
    await tab.hover();
    expect(await shadow()).toBe("none");
    await page.mouse.down();
    expect(await shadow()).toContain("inset");
    await page.mouse.move(0, 0);
    await page.mouse.up();
    expect(await shadow()).toBe("none");
    await page.close();
  },
);

it.concurrent.each(Object.keys(THEMES))(
  "a pressed row of a data grid looks different, also when it is chosen, in %s",
  async (theme) => {
    const page = await show(
      CHOICE.replace('choose="several"', 'choose="one"').replace("[choose]", ""),
      {
        theme,
        color: "light",
      },
    );
    for (const at of [0, 1]) {
      const cell = page.locator("cuttle-data-grid [data-choosable] > [part~=column-name]").nth(at);
      const box = await cell.boundingBox();
      if (!box) throw new Error("There is no cell");
      // A corner without text: what somebody sees, whatever layers it is made of.
      const clip = { x: box.x + 2, y: box.y + 4, width: 4, height: 4 };
      const look = async (): Promise<string> =>
        (await page.screenshot({ clip, animations: "disabled" })).toString("base64");
      await cell.hover();
      const before = await look();
      await page.mouse.down();
      expect(await look(), `row ${at + 1}`).not.toBe(before);
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
    await page.close();
  },
);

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
    ["group", MENU.replace("checkbox", "radio"), ["menuitemradio Grid"]],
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
    [
      "tree",
      `<cuttle-tree label="A"><cuttle-tree-item open>B<cuttle-tree-item>C</cuttle-tree-item></cuttle-tree-item></cuttle-tree>`,
      ["treeitem B"],
    ],
    [
      "group",
      `<cuttle-tree label="A"><cuttle-tree-item open>B<cuttle-tree-item>C</cuttle-tree-item></cuttle-tree-item></cuttle-tree>`,
      ["treeitem C"],
    ],
    [
      "row",
      GRID,
      [
        "columnheader Id",
        "columnheader Name",
        "columnheader Age",
        "gridcell 1",
        "rowheader Ada",
        "gridcell 36",
        "gridcell 2",
        "rowheader Bo",
        "gridcell 41",
      ],
    ],
  ])("has the items in the %s", async (list, html, items) => {
    const page = await show(html, { theme: "material-2" });
    if (list === "listbox") await page.getByRole("combobox").click();
    expect(await itemsOf(page, list)).toEqual(items);
    await page.close();
  });
});

it("tells a screen reader which choice of a combobox is current", async () => {
  const page = await show(COMBOBOX, { theme: "shadcn", color: "light" });
  await page.locator("#input").click();
  await page.keyboard.type("ban");
  await page.waitForTimeout(100);
  const session = await page.context().newCDPSession(page);
  const { nodes } = (await session.send("Accessibility.getFullAXTree")) as unknown as {
    nodes: readonly {
      readonly role?: { readonly value: string };
      readonly name?: { readonly value: string };
      readonly description?: { readonly value: string };
      readonly backendDOMNodeId?: number;
      readonly properties?: readonly {
        readonly name: string;
        readonly value: {
          readonly relatedNodes?: readonly { readonly backendDOMNodeId: number }[];
        };
      }[];
    }[];
  };
  const box = nodes.find(({ role }) => role?.value === "combobox");
  expect(box?.name?.value).toBe("Fruit");
  expect(box?.description?.value).toBe("Apple");
  const [current] =
    box?.properties?.find(({ name }) => name === "activedescendant")?.value.relatedNodes ?? [];
  const option = nodes.find(({ backendDOMNodeId: id }) => id === current?.backendDOMNodeId);
  expect([option?.role?.value, option?.name?.value]).toEqual(["option", "Banana"]);
  await page.close();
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
  "a chosen row of a tree": [
    `<cuttle-tree value="b"><cuttle-tree-item value="a">A</cuttle-tree-item></cuttle-tree>`,
    `<cuttle-tree value="a"><cuttle-tree-item value="a">A</cuttle-tree-item></cuttle-tree>`,
  ],
  "a checked row of a tree": [
    `<cuttle-tree multiple><cuttle-tree-item>A</cuttle-tree-item></cuttle-tree>`,
    `<cuttle-tree multiple><cuttle-tree-item selected>A</cuttle-tree-item></cuttle-tree>`,
  ],
  "a half checked row of a tree": [
    `<cuttle-tree multiple><cuttle-tree-item>A<cuttle-tree-item selected>B</cuttle-tree-item></cuttle-tree-item></cuttle-tree>`,
    `<cuttle-tree multiple><cuttle-tree-item>A<cuttle-tree-item selected>B</cuttle-tree-item><cuttle-tree-item>C</cuttle-tree-item></cuttle-tree-item></cuttle-tree>`,
  ],
  "where we are": [
    `<cuttle-nav-item href="#a">A</cuttle-nav-item>`,
    `<cuttle-nav-item href="#a" current>A</cuttle-nav-item>`,
  ],
  "the current tab of a tab bar": [
    `<cuttle-tab-bar-item href="#a">A</cuttle-tab-bar-item>`,
    `<cuttle-tab-bar-item href="#a" current>A</cuttle-tab-bar-item>`,
  ],
  "the current page": [
    `<cuttle-pagination page="2" pages="3"></cuttle-pagination>`,
    `<cuttle-pagination page="3" pages="4"></cuttle-pagination>`,
  ],
  "a command that is on": [
    `<cuttle-ribbon-item>A</cuttle-ribbon-item>`,
    `<cuttle-ribbon-item active>A</cuttle-ribbon-item>`,
  ],
  "a command that is disabled": [
    `<cuttle-ribbon-item>A</cuttle-ribbon-item>`,
    `<cuttle-ribbon-item disabled>A</cuttle-ribbon-item>`,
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
    // Every pair has to be in the window for its picture.
    await page.setViewportSize({ width: 800, height: (all.length / 2) * 66 });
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
    const page = await show(EVERYTHING + CONTROLS + CONTENT + TAB_BAR + PLAYER, {
      theme,
      forced: true,
    });
    const missing = await page.evaluate(async () => {
      const names =
        "button checkbox switch text-field textarea select combobox tab toggle slider file-field date-picker date-range-picker time-picker date-time-picker calendar pagination breadcrumb-item nav-item tab-bar-item accordion-item tree-item data-grid chip[selectable] list-item[href]".split(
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

  it("shows on every slider of a player", async ({ expect: check }) => {
    const page = await show(PLAYER, { theme, forced: true });
    const sliders = page.locator("cuttle-player[label=Open] [data-handle] > input");
    await check.poll(() => sliders.count()).toBe(3);
    for (const slider of await sliders.all()) {
      await slider.press("ArrowRight");
      // The slider itself is invisible, and the handle around it has the ring.
      const widest = await slider.evaluate((element) => {
        const drawn = [element, element.parentElement ?? element]
          .map((one) => getComputedStyle(one))
          .filter(({ outlineStyle }) => outlineStyle !== "none");
        return Math.max(0, ...drawn.map(({ outlineWidth }) => Number.parseFloat(outlineWidth)));
      });
      check(widest).toBeGreaterThanOrEqual(2);
    }
    await page.close();
  });
});

/** Text that is cut off, although there is no "..." for it. */
const cutOff = (page: Page): Promise<readonly string[]> =>
  page.evaluate(() => {
    const found: string[] = [];
    const look = (root: Document | ShadowRoot): void => {
      for (const element of root.querySelectorAll<HTMLElement>("*")) {
        if (element.shadowRoot) look(element.shadowRoot);
        const { overflowX, textOverflow, visibility } = getComputedStyle(element);
        const canHide = overflowX === "hidden" || overflowX === "clip";
        if (!canHide || textOverflow === "ellipsis" || visibility === "hidden") continue;
        if (element.clientWidth > 1 && element.scrollWidth > element.clientWidth + 1)
          found.push(`${(root as ShadowRoot).host?.localName} ${element.getAttribute("part")}`);
      }
    };
    look(document);
    return found;
  });

describe("the spacing of a theme", () => {
  const pages = {
    everything: EVERYTHING,
    "the controls": CONTENT + CONTROLS,
    "a drawer": DRAWER,
    "a dialog": DIALOG,
    "a menu": MENU,
    "a tab bar": TAB_BAR,
    "the player": PLAYER,
    "the ribbon": RIBBON,
  };
  // A test for each page, so that none comes near its limit on a busy computer.
  const cases = Object.keys(THEMES).flatMap((theme) =>
    [0.75, 1.5].flatMap((spacing) =>
      Object.entries(pages).map(([name, html]) => [theme, spacing, name, html] as const),
    ),
  );
  it.concurrent.for(cases)(
    "in %s can be %f times as large, with %s",
    async ([theme, spacing, , html], context) => {
      const usual = await show(html, { theme });
      const before = await cutOff(usual);
      await usual.close();
      const page = await show(html, { theme, spacing });
      context.expect(await problems(page)).toEqual([]);
      context.expect(await cutOff(page)).toEqual(before);
      await page.close();
    },
  );
});
