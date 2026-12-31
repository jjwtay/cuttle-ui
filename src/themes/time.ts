/** The colors of the designs to choose a time from, which are the same in every theme except for one. */
import { ink, strong } from "../internal/css.js";
import { CHOSEN } from "../internal/time-picker/chosen.js";

/** A part of the text color that is as visible in dark color themes. */
const layer = (percent: number): string =>
  ink(`calc(${percent}% * var(--cuttle-color-tint-scale))`);

/** Goes after the popup of a picker. `hover` is the color of a theme under the pointer. */
export const timeCss = (hover: string): string => `
  [part="popup"] { min-width: 0; padding: 0; }
  [data-view="tiles"] [part~="cell"] { background-color: ${layer(5)}; }
  :is([part~="number"], [part="dial"]) { background-color: ${layer(7)}; }
  [part="band"] { background-color: ${layer(8)}; }
  [part="hand"] { background-color: var(--cuttle-color-primary); }
  @media (hover: hover) {
    :is([part~="cell"]:not([aria-disabled="true"]), [part~="step"], button[part="number"]):hover { background-color: ${hover}; }
  }
  /* The ring is for the themes where the soft main color is as gray as the other numbers. */
  [part~="number-current"][part] {
    background-color: var(--cuttle-color-primary-soft);
    color: var(--cuttle-color-on-primary-soft);
    box-shadow: inset 0 0 0 2px var(--cuttle-color-primary);
  }
  ${strong(CHOSEN)} { background-color: var(--cuttle-color-primary); }
  ${CHOSEN} { color: var(--cuttle-color-on-primary); }
`;
