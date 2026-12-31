/** Looks for colors that are not those of the system in high contrast mode, in every theme. */

import type { Page } from "playwright";
import { describe, it } from "vitest";

import { useBrowser } from "./browser.ts";
import { PLAYER, RIBBON, TAB_BAR } from "./examples/bars.ts";
import { CHARTS } from "./examples/charts.ts";
import { CONTENT, CONTROLS, EVERYTHING, TOUCH } from "./examples/components.ts";
import {
  COLOR_VIEWS,
  COLORS,
  COMBOBOX,
  DATE_TIMES,
  DATES,
  DRAWER,
  MENU,
  MENU_BELOW,
  PERIOD,
  SHEET,
  TIMES,
} from "./examples/popups.ts";
import { pressable, wrongColors } from "./wrong-colors.ts";
import { THEMES } from "./looks.ts";

const show = useBrowser();

const SELECT = `<cuttle-select label="Fruit" value="a">
  <cuttle-option value="a">Apple</cuttle-option><cuttle-option value="b">Banana</cuttle-option></cuttle-select>`;
const WAITING = `<cuttle-button intent="primary"><cuttle-progress shape="circle" size="small"></cuttle-progress>Save</cuttle-button>
  <cuttle-tree value="a"><cuttle-tree-item value="a" lazy open>Notes</cuttle-tree-item></cuttle-tree>
  <cuttle-list><cuttle-list-item href="#a" selected>Mail<cuttle-chip slot="end" intent="danger">New</cuttle-chip>
    <cuttle-badge slot="end" intent="danger">3</cuttle-badge></cuttle-list-item></cuttle-list>`;
const VIEWS = ["tiles", "wheels", "clock", "list", "arrows", "columns"];

/** What shows at once. */
const PAGES: Readonly<Record<string, string>> = {
  everything: EVERYTHING,
  content: CONTENT,
  controls: CONTROLS,
  "a tab bar": TAB_BAR,
  ribbons: RIBBON,
  players: PLAYER,
  charts: CHARTS,
  "what is going on in something else": WAITING,
  "a menu": MENU,
  "a menu from the bottom": MENU_BELOW,
  "a sheet": SHEET,
  "what a finger moves": TOUCH,
  "a drawer": DRAWER,
};
/** What shows after a press on the field. */
const FIELDS: Readonly<Record<string, string>> = {
  "a select": SELECT,
  "a combobox": COMBOBOX,
  "a date picker": DATES,
  "a date range picker": PERIOD,
  "a date and time picker": DATE_TIMES,
  ...Object.fromEntries(
    VIEWS.map((view) => [`a time picker: ${view}`, TIMES.replace(" ", ` time-view="${view}" `)]),
  ),
  ...Object.fromEntries(
    COLOR_VIEWS.map((view) => [
      `a color picker: ${view}`,
      COLORS.replace(" ", ` color-view="${view}" `),
    ]),
  ),
};

/** Opens a page, and the popup of the field when there is one. */
const open = async (name: string, theme: string): Promise<Page> => {
  const page = await show(PAGES[name] ?? FIELDS[name] ?? "", { theme, forced: true });
  if (!(name in FIELDS)) return page;
  const toggle = page.locator("[part=toggle]");
  if (await toggle.count()) await toggle.click();
  else {
    await page.locator("#input").first().click();
    await page.keyboard.press("ArrowDown");
  }
  await page.locator("[part=popup]").first().waitFor({ timeout: 5000 });
  return page;
};

describe.concurrent.each(Object.keys(THEMES))("high contrast mode in %s", (theme) => {
  it.for(Object.keys({ ...PAGES, ...FIELDS }))(
    "only has colors of the system: %s",
    async (name, { expect: check }) => {
      const page = await open(name, theme);
      const wrong = new Set(await page.evaluate(wrongColors, null));
      const places = await page.evaluate(pressable);
      for (const { x, y } of places) {
        await page.mouse.move(x, y);
        for (const one of await page.evaluate(wrongColors, { x, y })) wrong.add(`pointer: ${one}`);
        await page.mouse.down();
        for (const one of await page.evaluate(wrongColors, { x, y })) wrong.add(`pressed: ${one}`);
        // Lets go elsewhere, so that nothing is chosen or closed.
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
      check(places.length).toBeGreaterThan(0);
      check([...wrong]).toEqual([]);
      await page.close();
    },
  );
});
