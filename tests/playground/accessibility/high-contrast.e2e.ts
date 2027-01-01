/** Looks at the components in the high contrast mode of Windows, in every theme. */

import process from "node:process";

import { describe, it } from "vitest";

import { useBrowser } from "./browser.ts";
import { CHARTS, chartOf, donutOf } from "./examples/charts.ts";
import { PLAYER, TAB_BAR } from "./examples/bars.ts";
import { CONTENT, CONTROLS, EVERYTHING, TOUCH } from "./examples/components.ts";
import { SHEET, TIMES } from "./examples/popups.ts";
import { DATA_TREE } from "./examples/trees.ts";
import { THEMES } from "./looks.ts";

const show = useBrowser();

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
  "a meter": [
    `<cuttle-meter value="20"><i slot="value">A</i></cuttle-meter>`,
    `<cuttle-meter value="80"><i slot="value">A</i></cuttle-meter>`,
  ],
  "the arc of a meter": [
    `<cuttle-meter shape="arc" size="small" value="20"><i slot="value">A</i></cuttle-meter>`,
    `<cuttle-meter shape="arc" size="small" value="80"><i slot="value">A</i></cuttle-meter>`,
  ],
  "a sparkline": ["<div></div>", `<cuttle-sparkline values="1 3 2"></cuttle-sparkline>`],
  "the bars of a sparkline": [
    `<cuttle-sparkline shape="bars" values="1 3 0"></cuttle-sparkline>`,
    `<cuttle-sparkline shape="bars" values="1 3 2"></cuttle-sparkline>`,
  ],
  "a chart": [
    `<div style="margin-top: -90px">${chartOf("few", `shape="bars"`, `rows: [{ a: 1, b: 9 }]`)}</div>`,
    `<div style="margin-top: -90px">${chartOf("many", `shape="bars"`, `rows: [{ a: 1, b: 2 }]`)}</div>`,
  ],
  "a donut": [
    `<div style="margin-top: -90px">${donutOf("half", "", `segments: [{ label: "", value: 1 }]`)}</div>`,
    `<div style="margin-top: -90px">${donutOf("whole", "", `segments: [{ label: "", value: 1 }, { label: "", value: 1 }]`)}</div>`,
  ],
  "a hidden series of a chart": [
    `<div style="margin-top: -30px">${chartOf("all", "", "")}</div>`,
    `<div style="margin-top: -30px">${chartOf("some", "", `hiddenSeries: ["web"]`)}</div>`,
  ],
  "a divider": ["<div></div>", "<cuttle-divider></cuttle-divider>"],
  "an avatar": ["<span>A</span>", `<cuttle-avatar name="A"></cuttle-avatar>`],
  "a chosen table row": [
    "<cuttle-table><table><tr><td>A</td></tr></table></cuttle-table>",
    `<cuttle-table><table><tr aria-selected="true"><td>A</td></tr></table></cuttle-table>`,
  ],
  "the picture a carousel shows": [
    `<cuttle-carousel index="0"><cuttle-carousel-item>A</cuttle-carousel-item><cuttle-carousel-item>A</cuttle-carousel-item></cuttle-carousel>`,
    `<cuttle-carousel index="1"><cuttle-carousel-item>A</cuttle-carousel-item><cuttle-carousel-item>A</cuttle-carousel-item></cuttle-carousel>`,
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
    const page = await show(
      EVERYTHING + CONTROLS + CONTENT + TAB_BAR + PLAYER + TOUCH + SHEET + CHARTS + DATA_TREE,
      {
        theme,
        forced: true,
      },
    );
    const missing = await page.evaluate(async () => {
      const names =
        "button checkbox switch text-field textarea select combobox tab toggle slider file-field date-picker date-range-picker time-picker date-time-picker color-picker color-panel calendar pagination breadcrumb-item nav-item tab-bar-item accordion-item tree-item data-tree-item data-tree-pager data-grid chip[selectable] list-item[href] swipe-action[slot=end] carousel sheet refresh chart donut".split(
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

  it.for(["tiles", "clock", "columns"])(
    "shows the chosen time in the color of the system: %s",
    async (view, { expect: check }) => {
      const page = await show(TIMES.replace(" ", ` time-view="${view}" `), { theme, forced: true });
      await page.locator("[part=toggle]").click();
      const chosen = page.locator("[part~=cell-selected], [part~=number-current]");
      await chosen.first().waitFor();
      const colors = await chosen.evaluateAll((all) => {
        const sample = document.createElement("i");
        sample.style.cssText = "forced-color-adjust: none; background: Highlight";
        document.body.append(sample);
        return [sample, ...all].map((one) => getComputedStyle(one).backgroundColor);
      });
      check(colors.length).toBeGreaterThan(2);
      check(new Set(colors).size).toBe(1);
      await page.close();
    },
  );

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
