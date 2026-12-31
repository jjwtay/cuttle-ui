/** Looks at the charts with axe: as they are, while the reader points at one, and as a table. */

import type { Page } from "playwright";

import { testWithAxe } from "./axe.ts";
import { CHARTS } from "./examples/charts.ts";

testWithAxe({
  charts: { html: CHARTS },
  "the values of a chart": {
    html: CHARTS,
    prepare: async (page: Page) => {
      await page.locator("#bars [part=plot]").hover();
      await page.locator("#bars [part=tip]").waitFor();
    },
  },
  "a part of a donut": {
    html: CHARTS,
    prepare: async (page: Page) => {
      await page.locator("#devices [part=legend-item]").first().hover();
      await page.locator("#devices [part~=slice-active]").waitFor();
    },
  },
});
