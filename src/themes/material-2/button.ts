/** The button of Material UI, from `Button.js`, `IconButton.js` and `TouchRipple.js`. */

import { space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { HELD, pressedCss } from "../pressed.js";
import { rippleCss } from "./ripple-css.js";

/** The CSS of the button. */
export const button = `
  [part="base"] {
    --_x: ${space(15)};
    --_y: ${space(5)};
    --_icon: 20px;
    --_edge: -4px;
    min-width: 64px;
    padding: var(--_y) var(--_x);
    border: var(--cuttle-border-width) solid transparent;
    border-radius: var(--cuttle-radius-control);
    font: var(--cuttle-font-weight-strong) var(--cuttle-font-size-md) / 1.75 var(--cuttle-font-family);
    letter-spacing: 0.02857em;
    text-transform: uppercase;
    transition-property: background-color, box-shadow, border-color, color;
    transition-duration: var(--cuttle-duration-normal);
    transition-timing-function: var(--cuttle-easing);
  }
  [part="effects"] { inset: calc(-1 * var(--cuttle-border-width)); }
  ::slotted(svg) { width: var(--_icon); height: var(--_icon); }
  ::slotted([slot="start"]) { margin-inline: var(--_edge) ${space(8)}; }
  ::slotted([slot="end"]) { margin-inline: ${space(8)} var(--_edge); }

  [data-size="small"] { --_x: ${space(9)}; --_y: 3px; --_icon: 18px; --_edge: -2px; font-size: var(--cuttle-font-size-sm); }
  [data-size="large"] { --_x: ${space(21)}; --_y: ${space(7)}; --_icon: 22px; font-size: var(--cuttle-font-size-lg); }
  [data-variant="text"] { --_x: ${space(7)}; }
  [data-variant="text"][data-size="small"] { --_x: ${space(4)}; }
  [data-variant="text"][data-size="large"] { --_x: ${space(10)}; }

  [data-variant="solid"] {
    background-color: var(--cuttle-intent);
    color: var(--cuttle-on-intent);
    box-shadow: var(--cuttle-shadow-1);
  }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"], [data-variant="text"] { color: var(--cuttle-intent-text); }
  [data-variant="outline"] {
    border-color: color-mix(in srgb, var(--cuttle-intent-text) 50%, transparent);
  }
  [data-variant="outline"][data-intent="neutral"] { border-color: var(--cuttle-intent-text); }

  @media (hover: hover) {
    [data-variant="solid"]:hover {
      background-color: var(--cuttle-intent-hover);
      box-shadow: var(--cuttle-shadow-2);
    }
    [data-variant="soft"]:hover {
      background-color: color-mix(in srgb, var(--cuttle-intent-soft), var(--cuttle-on-intent-soft) 8%);
    }
    [data-variant="outline"]:hover, [data-variant="text"]:hover {
      background-color: color-mix(in srgb,
        var(--cuttle-intent-text) calc(4% * var(--cuttle-color-tint-scale)), transparent);
    }
    [data-variant="outline"]:hover { border-color: var(--cuttle-intent-text); }
  }
  [data-variant="solid"]:focus-visible { box-shadow: var(--cuttle-shadow-3); }
  ${pressedCss({ solid: "30%", soft: "22%", tint: "18%" })}
  [data-variant="solid"]${HELD} { box-shadow: var(--cuttle-shadow-3); }

  [data-icon-only] {
    --_x: ${space(7)};
    --_y: ${space(7)};
    --_icon: 24px;
    min-width: 0;
    border-radius: 50%;
    font-size: 1.5rem;
    line-height: 1;
  }
  :host([data-group]) [data-icon-only] { --_y: ${space(6)}; border-radius: var(--cuttle-radius-control); }
  [data-icon-only][data-size] [part="label"] { display: flex; }
  [data-icon-only][data-size="small"] { --_x: ${space(4)}; --_y: ${space(4)}; --_icon: 18px; font-size: 1.125rem; }
  [data-icon-only][data-size="large"] { --_x: ${space(11)}; --_y: ${space(11)}; --_icon: 28px; font-size: 1.75rem; }

  ${extraSmall({ side: 7 })}
  [part="base"]:disabled {
    color: color-mix(in srgb, var(--cuttle-color-on-surface) 30%, transparent);
    box-shadow: none;
  }
  /* Twice, to win from an active one. */
  [part="base"]:is([data-variant="solid"], [data-variant="soft"]):disabled:disabled {
    background-color: color-mix(in srgb, var(--cuttle-color-on-surface) 13%, transparent);
  }
  [data-variant="outline"]:disabled {
    border-color: color-mix(in srgb, var(--cuttle-color-on-surface) 13%, transparent);
  }

  ${rippleCss}
  @media (prefers-reduced-motion: reduce) {
    [part="base"] { transition: none; }
  }
`;
