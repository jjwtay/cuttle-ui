/** The shortcuts of the date range picker, which no framework has as a component of its own. */
import { ink } from "../internal/css.js";

/** What differs. */
interface ShortcutOptions {
  readonly radius: string;
  readonly padding: string;
}

/** Goes in the theme as `date-shortcut`. */
export const dateShortcutCss = ({ radius, padding }: ShortcutOptions): string => `
  [part="base"] { padding: ${padding}; border-radius: ${radius}; font-size: var(--cuttle-font-size-md); line-height: 1.5; }
  @media (hover: hover) { [part="base"]:enabled:hover { background-color: ${ink("8%")}; } }
  [part="base"][data-selected] { background-color: var(--cuttle-color-primary-soft); color: var(--cuttle-color-on-primary-soft); }
`;
