/** Looks at pages with axe, in every theme and color theme. */

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import type { Page } from "playwright";
import { describe, it } from "vitest";

import { useBrowser } from "./browser.ts";
import { LOOKS } from "./looks.ts";

const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

/** What axe finds, as short lines. */
export const problems = async (page: Page): Promise<readonly string[]> => {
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
    // themselves, and the test of the tree below checks the names. The pager of a data tree says
    // "page 1 of 3" for what shows as "1 / 3". Its button has both, and axe still looks at that.
    // The keys beside an item in the menu of a row are not its name. A screen reader gets those from
    // aria-keyshortcuts, and the test of that menu checks it.
    return violations.flatMap(({ id, nodes }) =>
      nodes
        .filter(
          ({ target }) =>
            id !== "label-content-name-mismatch" ||
            !/(?:^|[ >,])cuttle-(?:tree-item|data-tree-(?:item|pager)|menu-item\[part="menu-item move-\w+"\])[^ >]*$/.test(
              String(target.at(-1)),
            ),
        )
        .map(({ target, failureSummary }) => `${id}: ${target.join(" ")} ${failureSummary}`),
    );
  });
};

export interface Example {
  readonly html: string;
  /** What to do on the page before axe looks at it, such as opening something. */
  readonly prepare?: (page: Page) => Promise<void>;
}
/** Makes the page as small as a phone. */
export const onPhone = async (page: Page): Promise<void> => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.waitForTimeout(400);
};
/** A test for each example in every theme and color theme. */
export const testWithAxe = (examples: Readonly<Record<string, Example>>): void => {
  const show = useBrowser();
  describe.concurrent.each(LOOKS)("axe in %s, %s", (theme, color) => {
    it.each(Object.entries(examples))(
      "finds nothing wrong with %s",
      async (_, { html, prepare }) => {
        const page = await show(html, { theme, color });
        await prepare?.(page);
        const found = await problems(page);
        await page.close();
        if (found.length > 0) throw new Error(found.slice(0, 12).join("\n"));
      },
    );
  });
};
