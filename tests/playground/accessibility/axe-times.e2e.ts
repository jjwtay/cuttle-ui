/** Looks at every design to choose a time from with axe. The standard one is with the other popups. */

import type { Page } from "playwright";

import { onPhone, testWithAxe } from "./axe.ts";
import type { Example } from "./axe.ts";
import { DATE_TIMES, TIMES } from "./examples/popups.ts";

const openPicker = (page: Page): Promise<void> => page.locator("[part=toggle]").click();
const withView = (view: string): Example => ({
  html: TIMES.replace(" ", ` time-view="${view}" min="13:00" `),
  prepare: openPicker,
});

testWithAxe({
  "a time on wheels": withView("wheels"),
  "a time on a clock": withView("clock"),
  "a time in one list": withView("list"),
  "a time with arrows": withView("arrows"),
  "a time in lists": withView("columns"),
  "a time in a tab": {
    html: DATE_TIMES,
    prepare: async (page) => {
      await onPhone(page);
      await openPicker(page);
      await page.locator("[part=tab]").last().click();
    },
  },
});
