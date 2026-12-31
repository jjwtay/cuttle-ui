/** Looks at everything that opens over a page with axe. */

import type { Page } from "playwright";

import { testWithAxe } from "./axe.ts";
import {
  COMBOBOX,
  DATES,
  DATE_TIMES,
  DIALOG,
  DRAWER,
  MENU,
  MENU_BELOW,
  PERIOD,
  POPOVER,
  SHEET,
  TIMES,
} from "./examples/popups.ts";

const openPicker = (page: Page): Promise<void> => page.locator("[part=toggle]").click();
const openChoices = async (page: Page): Promise<void> => {
  await page.locator("#input").click();
  await page.keyboard.press("ArrowDown");
};

testWithAxe({
  "an open menu": { html: MENU },
  "an open menu from the bottom": { html: MENU_BELOW },
  "an open sheet": { html: SHEET },
  "an open dialog": { html: DIALOG },
  "an open popover": { html: POPOVER },
  "an open drawer": { html: DRAWER },
  "open days": { html: DATES, prepare: openPicker },
  "open times": { html: TIMES, prepare: openPicker },
  "open days and times": { html: DATE_TIMES, prepare: openPicker },
  "an open period": { html: PERIOD, prepare: openPicker },
  "an open combobox": { html: COMBOBOX, prepare: openChoices },
});
