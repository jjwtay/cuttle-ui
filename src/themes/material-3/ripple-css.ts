/** The circles of Material 3 are those of Material 2, but fainter and faster. */
import { rippleCss as older } from "../material-2/ripple-css.js";

/** For every component with a ripple. */
export const rippleCss = `
  ${older}
  .ripple { opacity: 0.12; animation-duration: 450ms; }
  @keyframes enter { from { transform: scale(0.2); opacity: 0.12; } to { transform: scale(1); opacity: 0.12; } }
`;
