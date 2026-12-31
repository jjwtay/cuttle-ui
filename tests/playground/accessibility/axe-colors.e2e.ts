/** Looks at every design to choose a color from with axe. */

import { testWithAxe } from "./axe.ts";
import { COLOR_VIEWS, COLORS } from "./examples/popups.ts";

testWithAxe(
  Object.fromEntries(
    COLOR_VIEWS.map((view) => [
      `a color from: ${view}`,
      {
        html: COLORS.replace(" ", ` color-view="${view}" `),
        prepare: (page) => page.locator("[part=toggle]").click(),
      },
    ]),
  ),
);
