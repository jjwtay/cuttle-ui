/** The designs to choose a time from. They only differ in how that works, not in what can be chosen. */

/**
 * `tiles` has all hours and minutes at once. `wheels` turn. `clock` is a round one: first the hour,
 * then the minute. `list` has whole times, such as every half hour. `arrows` are large numbers that
 * go up and down. `columns` are lists of hours and minutes.
 */
export type TimeView = "arrows" | "clock" | "columns" | "list" | "tiles" | "wheels";

const VIEWS: readonly TimeView[] = ["arrows", "clock", "columns", "list", "tiles", "wheels"];

/** The design that the page wants, or else tiles, and wheels on a phone. */
export const shownView = (view: string, isPhone: boolean): TimeView =>
  VIEWS.find((one) => one === view) ?? (isPhone ? "wheels" : "tiles");
