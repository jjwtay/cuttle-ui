/** The buttons and toggles in a bar with a color, which have to be readable on it. */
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
/** For what opens from a bar and has the color of the page again. The ink follows by itself. */
export const offColor =
  "--_bar-held: initial; --_bar-hover: initial; --_bar-clear: initial; --_bar-under: initial;";
/** What a toggle with a color that is partly transparent lies on. */
export const UNDER = "var(--_bar-under, transparent)";
