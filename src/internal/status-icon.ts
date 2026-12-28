/** The simple signs that go with an intent, so that its meaning is not only in its color. */
import { html } from "./lit.js";
import type { Intent } from "./variables.js";

const CIRCLE = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18";
const PATHS: Readonly<Record<Intent, string>> = {
  success: `${CIRCLE}M8 12.5l3 3 5-6.5`,
  warning: "M12 4L2.5 20h19zM12 10v5M12 17v1",
  danger: `${CIRCLE}M12 7v6M12 16v1`,
  info: `${CIRCLE}M12 11v6M12 7v1`,
  primary: `${CIRCLE}M12 11v6M12 7v1`,
  secondary: `${CIRCLE}M12 11v6M12 7v1`,
  neutral: `${CIRCLE}M12 11v6M12 7v1`,
};

/** The sign of an intent, as the part `icon`. A page can put another one in the slot `start`. */
export const statusIcon = (intent: Intent): unknown =>
  html`<svg part="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d=${PATHS[intent] ?? PATHS.neutral} />
  </svg>`;

/** Before the theme. */
export const statusIconBase = `
  [part="icon"], ::slotted(svg[slot="start"]) { flex: none; width: 1.25em; height: 1.25em; }
  [part="icon"] { fill: none; stroke: currentColor; stroke-width: 2; }
`;
