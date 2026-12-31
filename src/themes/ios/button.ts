/** The button of iOS 26: a capsule, 44px high. */
import { ink, mix, space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { HELD, pressedCss } from "../pressed.js";

/** The CSS of the button. */
export const button = `
  [part="base"] {
    gap: ${space(6)};
    padding: ${space(10)} ${space(19)};
    border: var(--cuttle-border-width) solid transparent;
    border-radius: 99px;
    font: 500 var(--cuttle-font-size-md) / 1.375rem var(--cuttle-font-family);
    transition: background-color var(--cuttle-duration-fast) var(--cuttle-easing),
      scale var(--cuttle-duration-normal) cubic-bezier(0.34, 1.6, 0.64, 1);
  }
  ::slotted(svg) { width: 22px; height: 22px; }
  [data-size="small"] { padding: ${space(6)} ${space(13)}; font-size: var(--cuttle-font-size-sm); line-height: 1.125rem; }
  [data-size="large"] { padding: ${space(14)} ${space(23)}; font-size: var(--cuttle-font-size-lg); }
  [data-icon-only] { min-width: 44px; padding: ${space(9)}; }
  [data-icon-only][data-size="small"] { min-width: 32px; padding: ${space(5)}; }
  [data-icon-only][data-size="large"] { min-width: 52px; padding: ${space(11)}; }
  [data-icon-only] [part="label"] { display: flex; }
  [data-icon-only] ::slotted(svg) { width: 24px; height: 24px; }
  [data-icon-only][data-size="small"] ::slotted(svg) { width: 20px; height: 20px; }
  [data-icon-only][data-size="large"] ::slotted(svg) { width: 28px; height: 28px; }

  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"], [data-variant="text"] { color: var(--cuttle-intent-text); }
  [data-variant="outline"] { border-color: ${mix("var(--cuttle-intent-text)", "60%")}; }
  [data-variant="outline"][data-intent="neutral"] { border-color: var(--cuttle-border-control); }
  /* In a bar it floats, on its own piece of glass. */
  [data-variant="text"] {
    background-color: var(--_float, transparent);
    box-shadow: var(--_float-edge, none);
    -webkit-backdrop-filter: var(--_float-blur, none);
    backdrop-filter: var(--_float-blur, none);
  }

  @media (hover: hover) {
    [data-variant="solid"]:hover { background-color: var(--cuttle-intent-hover); }
    [data-variant="soft"]:hover { background-color: ${mix("var(--cuttle-on-intent-soft)", "6%", "var(--cuttle-intent-soft)")}; }
    :is([data-variant="outline"], [data-variant="text"]):hover { background-color: ${mix("var(--cuttle-intent-text)", "calc(5% * var(--cuttle-color-tint-scale))", "var(--_float, transparent)")}; }
  }
  ${pressedCss({ solid: "36%", soft: "18%", tint: "16%" })}
  /* It swells a little under the finger. */
  [part="base"]:enabled${HELD} { scale: 1.03; }
  [data-icon-only]:enabled${HELD} { scale: 1.1; }

  ${extraSmall({ side: 9 })}
  [part="base"]:disabled { border-color: transparent; color: ${ink("30%")}; }
  [part="base"]:is([data-variant="solid"], [data-variant="soft"]):disabled:disabled { background-color: ${ink("8%")}; }
  @media (prefers-reduced-motion: reduce) { [part="base"] { transition: none; } [part="base"]:enabled${HELD} { scale: none; } }
  @media (prefers-contrast: more) {
    [data-variant="text"] { background-color: transparent; -webkit-backdrop-filter: none; backdrop-filter: none; }
  }
`;
