/** The styles of a row in a data tree that the regular tree does not have. */
import { space } from "../css.js";

/** A form is in line with the rows that could be there. */
export const dataTreeItemBase = `
  [part="form"] {
    padding-block: ${space(4)} ${space(12)};
    padding-inline: calc(var(--_start) + var(--_level) * var(--_indent) + 24px + ${space(4)}) ${space(12)};
  }
  ::slotted([slot="form"]) { display: block; }
`;
