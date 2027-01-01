/** The pager of a data tree. No framework has one, so it is a row of their tree with small buttons. */
import { mix, strong } from "../internal/css.js";

interface TreePagerOptions {
  /** What a button gets under the pointer. */
  readonly hover: string;
  /** The corners of the buttons. Default: those of a control. */
  readonly radius?: string;
  /** How much of a button shows that cannot be used. */
  readonly disabled?: number;
}

/** `row` is the CSS of a row of the tree, which has the height and the text. */
export const treePagerCss = (
  row: string,
  { hover, radius, disabled = 0.38 }: TreePagerOptions,
): string => `
  ${row}
  /* Only its buttons can be pressed. */
  ${strong('[part="row"]')} { background-color: transparent; }
  ${radius ? `button, input { border-radius: ${radius}; }` : ""}
  button:disabled { opacity: ${disabled}; }
  @media (hover: hover) { button:enabled:hover { background-color: ${hover}; color: ${mix("var(--cuttle-color-on-surface)", "60%", "var(--cuttle-color-on-surface-muted)")}; } }
`;
