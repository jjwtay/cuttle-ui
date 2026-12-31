/** Looks at most of the components with axe, while they are closed. */

import { testWithAxe } from "./axe.ts";
import { CONTENT, CONTROLS, EVERYTHING } from "./examples/components.ts";

testWithAxe({
  everything: { html: EVERYTHING },
  "the content": { html: CONTENT },
  "the controls": { html: CONTROLS },
});
