/** The combobox in a theme: the look of its select, with chips and a button to clear it. */
import { ink, mix, space } from "../internal/css.js";

/** What differs. */
interface ComboboxOptions {
  /** The styles of the select. */
  readonly select: string;
  /** Around the chips, so that a field with one row of them is as high as another field. */
  readonly around: Readonly<Record<"small" | "medium" | "large", string>>;
  /** The corners of the button. */
  readonly radius: string;
  /** Between the list and its edge, for a text instead of a choice. */
  readonly text: string;
}

/** Goes in the theme as `combobox`. */
export const comboboxCss = ({ select, around, radius, text }: ComboboxOptions): string => `
  ${select}
  [part="chips"] { gap: ${space(4)}; }
  [part="chips"][data-filled] { padding-block: ${around.medium}; }
  [data-size="small"] [part="chips"][data-filled] { padding-block: ${around.small}; }
  [data-size="large"] [part="chips"][data-filled] { padding-block: ${around.large}; }
  [part="chips"][data-filled] [part~="input"] { height: 24px; padding-block: 0; }
  [data-size="extra-small"] [part="chips"][data-filled] { padding-block: 0; }
  [data-size="extra-small"] [part="chips"][data-filled] [part~="input"] { height: auto; }
  /* It stays 24px high, and lies over the border. */
  [data-size="extra-small"] [part="clear"] { margin-block: -1px; }
  [part="clear"] { border-radius: ${radius}; color: var(--cuttle-color-on-surface-muted); font-size: 0.875rem; }
  @media (hover: hover) { [part="clear"]:hover { background-color: ${ink("8%")}; } }
  [part="empty"], [part="loading"] {
    padding: ${text};
    color: ${mix("var(--cuttle-color-on-surface-muted)", "100%")};
    font-size: var(--cuttle-font-size-md);
    line-height: 1.5;
  }
`;
