/** The button for the menu of a row in a data tree. No framework has one in its tree. */
import { mix } from "../internal/css.js";

interface TreeMoreOptions {
  /** How much of the color of the text it gets under the pointer, over that of the row. */
  readonly hover?: string;
  /** Its corners. Default: those of a control. */
  readonly radius?: string;
}

/** `row` is the CSS of a row of the tree. */
export const dataTreeItemCss = (
  row: string,
  { hover = "10%", radius }: TreeMoreOptions = {},
): string => `
  ${row}
  ${radius ? `[part="more"] { border-radius: ${radius}; }` : ""}
  @media (hover: hover) { [part="more"]:hover { background-color: ${mix("currentColor", hover)}; } }
`;
