/** Looks at the components with less and with more space than a theme has. */

import type { Page } from "playwright";
import { describe, it } from "vitest";

import { problems } from "./axe.ts";
import { useBrowser } from "./browser.ts";
import { PLAYER, RIBBON, TAB_BAR } from "./examples/bars.ts";
import { CONTENT, CONTROLS, EVERYTHING, TOUCH } from "./examples/components.ts";
import { DIALOG, DRAWER, MENU, MENU_BELOW, SHEET } from "./examples/popups.ts";
import { THEMES } from "./looks.ts";

const show = useBrowser();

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
    "a menu from the bottom": MENU_BELOW,
    "a sheet": SHEET,
    "what a finger moves": TOUCH,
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
