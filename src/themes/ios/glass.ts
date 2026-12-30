/**
 * The glass of iOS 26: blurred, with a light edge. Only for what floats above the page, and never
 * one inside another. Safari cannot bend what is behind it, as an app from the App Store can.
 */
import { ink, mix } from "../../internal/css.js";
import { SAFE } from "../../internal/safe-area.js";

/** White along the edge: all of it on light glass, and less on dark glass. */
const light = (part: string): string =>
  mix("white", `calc(${part} / var(--cuttle-color-tint-scale) / var(--cuttle-color-tint-scale))`);

const EDGE = `inset 0 0 0 0.5px ${ink("14%")}, inset 1px 1px 0.5px -0.5px ${light("100%")}, inset -1px -1px 0.5px -0.5px ${light("100%")}`;
const BLUR = "blur(20px) saturate(180%)";
/** How much of the color is left. A page can set `--cuttle-glass`, and 100% makes it solid. */
const fill = (solid: string): string =>
  mix("var(--cuttle-color-surface-raised)", `var(--cuttle-glass, ${solid})`);

/** The declarations of glass. `solid` is more for what has much text. */
export const glass = (solid: string, shadow = "var(--cuttle-shadow-3)"): string => `
  background-color: ${fill(solid)};
  box-shadow: ${EDGE}, ${shadow};
  -webkit-backdrop-filter: ${BLUR};
  backdrop-filter: ${BLUR};
`;
/** For someone who wants more contrast: solid, with a clear edge. */
export const solidGlass = (selector: string): string => `
  @media (prefers-contrast: more) {
    ${selector} {
      border: 1px solid var(--cuttle-border-control);
      background-color: var(--cuttle-color-surface-raised);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }
`;

/**
 * Gives the buttons in a bar their glass. They are in the page, so it goes in variables. In a bar
 * with a color it is that color, pushed to the side where its text stays readable.
 */
export const glassButtons = `
  [part="base"] { --_glass: ${mix("var(--cuttle-intent-shift)", "16%")}; }
  [data-intent="neutral"] { --_glass: ${fill("70%")}; }
  ::slotted(:is(cuttle-button, cuttle-menu)) {
    --_float: var(--_glass);
    --_float-edge: ${EDGE}, var(--cuttle-shadow-2);
    --_float-blur: ${BLUR};
  }
`;

/** What scrolls under a bar fades out at its lower edge, so that no text is behind that of the bar. */
export const fadeUnderBar = `
  position: absolute;
  z-index: -1;
  inset: calc(-1 * ${SAFE.top}) calc(-1 * ${SAFE.inline}) -12px;
  background-image: linear-gradient(
    var(--cuttle-color-surface) calc(100% - 20px),
    ${mix("var(--cuttle-color-surface)", "80%")} calc(100% - 12px),
    transparent
  );
  content: "";
  pointer-events: none;
`;
