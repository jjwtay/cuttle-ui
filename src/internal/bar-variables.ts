/** What a bar tells the buttons and toggles in it, so that they fit in it and can be read on it. */
import { mix } from "./css.js";

/**
 * What a bar with a color tells the buttons in it, however deep. Each has a default, for a button
 * that is not in one.
 */
export const onColor = `
  /* What the text of a pressed button goes toward, in place of the text of the page. */
  --_bar-ink: currentColor;
  /* The fill of a pressed button: to the side where the text of the bar stays readable. */
  --_bar-held: ${mix("var(--cuttle-intent-shift)", "18%")};
  /* The same under the mouse. */
  --_bar-hover: ${mix("var(--cuttle-intent-shift)", "10%")};
  /* What has a background of its own lets the bar through. */
  --_bar-clear: transparent;
  /* Toggles have too many colors for that. They lie on the color of the page. */
  --_bar-under: var(--cuttle-color-surface);
`;
/** The same for a bar at a side of the page, where the buttons lie under each other. */
export const stacked = `
  /* As wide as the bar, with the text at the start. */
  --_bar-display: flex;
  --_bar-justify: flex-start;
  /* One with only an icon stays square. */
  --_bar-fit: fit-content;
`;
/** For what opens from a bar and is as everywhere again. The ink follows by itself. */
export const offBar = `${[
  "held",
  "hover",
  "clear",
  "under",
  "display",
  "justify",
  "fit",
  "decoration",
]
  .map((name) => `--_bar-${name}: initial;`)
  .join(" ")}`;
/** What a toggle with a color that is partly transparent lies on. */
export const UNDER = "var(--_bar-under, transparent)";
