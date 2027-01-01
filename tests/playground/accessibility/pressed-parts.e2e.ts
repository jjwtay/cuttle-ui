/** Looks at what else can be pressed, in every theme. */

import { expect, it } from "vitest";

import { useBrowser } from "./browser.ts";
import { TAB_BAR } from "./examples/bars.ts";
import { CHARTS } from "./examples/charts.ts";
import { TOUCH } from "./examples/components.ts";
import { CHOICE } from "./examples/grids.ts";
import { MENU_BELOW, SHEET } from "./examples/popups.ts";
import { CHECKED_DATA_TREE, DATA_TREE, MOVING_DATA_TREE } from "./examples/trees.ts";
import { THEMES } from "./looks.ts";

const show = useBrowser();

it.concurrent.each(Object.keys(THEMES))(
  "what else is pressed like a button shows it in %s",
  async (theme) => {
    const page = await show(
      `<cuttle-toggle-group label="View"><cuttle-toggle>List</cuttle-toggle></cuttle-toggle-group>
      <cuttle-pagination pages="3"></cuttle-pagination>
      <cuttle-calendar value="2026-12-24"></cuttle-calendar>
      <cuttle-color-panel color-view="swatches"></cuttle-color-panel>
      <cuttle-color-picker value="gold"></cuttle-color-picker>
      <cuttle-chip removable>Chip</cuttle-chip>
      <cuttle-tree><cuttle-tree-item lazy open error="No">Row</cuttle-tree-item></cuttle-tree>
      <cuttle-alert closable>Text</cuttle-alert>${CHOICE}
      <cuttle-data-grid id="failed" server error="No" style="height: 90px"></cuttle-data-grid>${DATA_TREE}${CHECKED_DATA_TREE}${MOVING_DATA_TREE}${CHARTS}`,
      { theme, color: "light" },
    );
    for (const selector of [
      "cuttle-toggle [part=base]",
      "cuttle-pagination [part=page] >> nth=1",
      "cuttle-calendar [part=day] >> nth=9",
      "cuttle-calendar [part~=step] >> nth=0",
      "cuttle-color-panel [part~=swatch] >> nth=9",
      "cuttle-color-picker [part=sample]",
      "cuttle-color-picker [part=toggle]",
      "cuttle-chip [part=remove]",
      "cuttle-tree-item [part=row]",
      "cuttle-tree-item [part=retry]",
      "cuttle-data-tree-item [part=row] >> nth=2",
      "cuttle-data-tree-item [part=arrow] >> nth=0",
      "#checks cuttle-data-tree-item [part=row] >> nth=1",
      "#moves cuttle-data-tree-item [part=more] >> nth=1",
      "cuttle-data-tree-pager [part=next] >> nth=0",
      "cuttle-data-tree-pager [part=number] >> nth=0",
      "cuttle-alert [part=close]",
      // The first one is so narrow that the button of its filter is in the middle.
      "cuttle-data-grid [data-sortable] >> nth=1",
      "cuttle-data-grid [part=checkbox] >> nth=1",
      "cuttle-grid-header [data-filtered] [part=filter]",
      "#failed [part=retry]",
      "#bars [part=legend-item] >> nth=0",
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
  "what belongs to a finger shows that it is pressed in %s",
  async (theme) => {
    const cases = [
      [TOUCH, "#swiped cuttle-swipe-action[slot=end] [part=base] >> nth=0"],
      [TOUCH, "cuttle-carousel [part~=next] >> nth=0"],
      [TOUCH, "cuttle-carousel [part~=dot] >> nth=1"],
      [SHEET, "cuttle-sheet [part=close]"],
      [MENU_BELOW, "cuttle-menu [part=cancel]"],
    ] as const;
    for (const [html, selector] of cases) {
      const page = await show(html, { theme });
      const part = page.locator(selector);
      const shadow = (): Promise<string> =>
        part.evaluate((element) => getComputedStyle(element).boxShadow);
      await part.hover();
      const before = await shadow();
      await page.mouse.down();
      expect(await shadow(), selector).toContain("inset");
      expect(await shadow(), selector).not.toBe(before);
      await page.close();
    }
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
