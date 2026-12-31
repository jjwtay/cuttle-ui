/** Looks at the tab bar, the ribbon and the player with axe, also on a phone. */

import { onPhone, testWithAxe } from "./axe.ts";
import { PLAYER, RIBBON, TAB_BAR } from "./examples/bars.ts";

testWithAxe({
  "the player": { html: PLAYER },
  "the player on a phone": { html: PLAYER, prepare: onPhone },
  "the ribbon": { html: RIBBON },
  "the ribbon on a phone": { html: RIBBON, prepare: onPhone },
  "a tab bar": { html: TAB_BAR },
  "a tab bar on a phone": { html: TAB_BAR, prepare: onPhone },
});
