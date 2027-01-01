/** Looks at most of the components with axe, while they are closed. */

import { testWithAxe } from "./axe.ts";
import { CONTENT, CONTROLS, EVERYTHING, TOUCH } from "./examples/components.ts";
import { CHECKED_DATA_TREE, DATA_TREE, MOVING_DATA_TREE } from "./examples/trees.ts";

testWithAxe({
  everything: { html: EVERYTHING },
  "the content": { html: CONTENT },
  "the controls": { html: CONTROLS },
  "what a finger moves": { html: TOUCH },
  "a data tree with a form": { html: DATA_TREE },
  "a data tree with checkboxes": { html: CHECKED_DATA_TREE },
  "a data tree with rows that move": { html: MOVING_DATA_TREE },
});
