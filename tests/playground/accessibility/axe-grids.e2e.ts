/** Looks at the data grid with axe: its filters, its tools, and with a server. */

import type { Page } from "playwright";

import { testWithAxe } from "./axe.ts";
import { COLUMNS, EXPORT, FILTER, SERVER } from "./examples/grids.ts";

const openFilter = async (page: Page): Promise<void> => {
  await page.locator("cuttle-grid-header [data-filtered] [part=filter]").click();
  await page.locator("cuttle-grid-filter cuttle-text-field").nth(1).waitFor();
  await page.waitForTimeout(400);
};
const openTool =
  (tool: string) =>
  async (page: Page): Promise<void> => {
    await page.locator("cuttle-grid-pages cuttle-pagination").waitFor();
    await page.locator(`${tool} cuttle-button[slot=trigger]`).click();
    await page.waitForTimeout(400);
  };

testWithAxe({
  "an open filter": { html: FILTER, prepare: openFilter },
  "a grid whose server failed": { html: SERVER },
  "a grid that is loading": { html: SERVER.replace('error="No connection"', "") },
  "the columns of a grid": { html: COLUMNS, prepare: openTool("cuttle-grid-columns") },
  "the export of a grid": { html: EXPORT, prepare: openTool("cuttle-grid-export") },
});
