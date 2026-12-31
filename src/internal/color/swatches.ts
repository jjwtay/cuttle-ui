/** The colors that a page gives to choose from. */

/** One of them, with a name. */
export interface ColorSwatch {
  /** Any color that CSS knows, such as `#2885fd` or `rebeccapurple`. */
  readonly value: string;
  /** Its name, for a screen reader and the mouse. Default: its code. */
  readonly label?: string;
}
/** A list, or a text with a space between them, as in an attribute. */
export type ColorSwatches = string | readonly (string | ColorSwatch)[];

/** Each of them as an object. There are spaces and commas in `rgb(1, 2, 3)` too. */
export const swatchesFrom = (
  swatches: ColorSwatches | null | undefined,
): readonly ColorSwatch[] => {
  const list =
    typeof swatches === "string"
      ? (swatches.match(/[^\s,(]+(?:\([^)]*\))?/g) ?? [])
      : (swatches ?? []);
  return list.map((one) => (typeof one === "string" ? { value: one } : one));
};
