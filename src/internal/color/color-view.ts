/** The designs to choose a color from. They only differ in how that works. */

/**
 * `area` has every color: how strong and how bright it is, with a slider for the hue. `swatches` are
 * a few ready colors, or those of the page. `shades` are families of colors, each from light to
 * dark. `grid` has many colors at once. `wheel` has all hues in a circle. `sliders` are for red,
 * green and blue, with their numbers.
 */
export type ColorView = "area" | "grid" | "shades" | "sliders" | "swatches" | "wheel";

const VIEWS: readonly ColorView[] = ["area", "grid", "shades", "sliders", "swatches", "wheel"];

/** The design that the page wants, or else the area. */
export const shownView = (view: string): ColorView => VIEWS.find((one) => one === view) ?? "area";
/** Whether one press is all there is to do. */
export const isOnePress = (view: string, alpha: boolean): boolean =>
  !alpha && ["swatches", "grid"].includes(shownView(view));
