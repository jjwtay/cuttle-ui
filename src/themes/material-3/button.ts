/** The buttons of Material 3, from the tokens of `filled-button` and the others. */
import { ink, mix, space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { HELD, pressedCss } from "../pressed.js";
import { rippleCss } from "./ripple-css.js";

const layer = (part: string, over: string): string => mix("currentColor", part, over);

/** The CSS of the button. */
export const button = `
  [part="base"] {
    --_x: ${space(23)};
    gap: ${space(8)};
    height: 40px;
    padding: 0 var(--_x);
    border: var(--cuttle-border-width) solid transparent;
    border-radius: 99px;
    font: var(--cuttle-font-weight-strong) var(--cuttle-font-size-md) / 1.25rem var(--cuttle-font-family);
    letter-spacing: 0;
    transition: background-color 150ms, box-shadow 280ms var(--cuttle-easing);
  }
  [part="effects"] { inset: calc(-1 * var(--cuttle-border-width)); }
  ::slotted(svg) { width: 18px; height: 18px; }
  ::slotted([slot="start"]) { margin-inline-start: ${space(-8)}; }
  ::slotted([slot="end"]) { margin-inline-end: ${space(-8)}; }
  [data-size="small"] { --_x: ${space(15)}; height: 32px; }
  [data-size="large"] { --_x: ${space(31)}; height: 48px; font-size: var(--cuttle-font-size-lg); }
  [data-variant="text"] { --_x: ${space(11)}; }
  [data-variant="text"] ::slotted([slot]) { margin-inline: 0; }

  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-border-control); color: var(--cuttle-intent-text); }
  [data-variant="text"] { color: var(--cuttle-intent-text); }

  @media (hover: hover) {
    [data-variant="solid"]:hover { background-color: ${layer("8%", "var(--cuttle-intent)")}; box-shadow: var(--cuttle-shadow-1); }
    [data-variant="soft"]:hover { background-color: ${layer("8%", "var(--cuttle-intent-soft)")}; box-shadow: var(--cuttle-shadow-1); }
    [data-variant="outline"]:hover, [data-variant="text"]:hover { background-color: var(--_bar-hover, ${layer("8%", "transparent")}); }
  }
  ${pressedCss({ solid: "20%", toward: "black", soft: "16%", tint: "18%" })}
  [part="base"]${HELD} { box-shadow: none; }

  [data-icon-only] { width: 40px; padding: 0; }
  [data-icon-only][data-size="small"] { width: 32px; }
  [data-icon-only][data-size="large"] { width: 48px; }
  [data-icon-only] [part="label"] { display: flex; }
  [data-icon-only] ::slotted(svg) { width: 24px; height: 24px; }
  [data-icon-only][data-size="small"] ::slotted(svg) { width: 18px; height: 18px; }

  ${extraSmall({ side: 9 })}
  [part="base"]:disabled { color: ${ink("38%")}; box-shadow: none; }
  /* Twice, to win from an active one. */
  [part="base"]:is([data-variant="solid"], [data-variant="soft"]):disabled:disabled { background-color: ${ink("12%")}; }
  [data-variant="outline"]:disabled { border-color: ${ink("12%")}; }
  ${rippleCss}
  @media (prefers-reduced-motion: reduce) { [part="base"] { transition: none; } }
`;
