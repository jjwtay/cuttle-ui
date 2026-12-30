/** The button of Fluent, from `useButtonStyles`. */
import { ink, mix, space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { HELD, pressedCss } from "../pressed.js";

const TOWARD = "var(--cuttle-color-hover-toward)";

/** The CSS of the button. */
export const button = `
  [part="base"] {
    gap: ${space(6)};
    min-width: 96px;
    padding: ${space(5)} ${space(11)};
    border: var(--cuttle-border-width) solid transparent;
    border-radius: var(--cuttle-radius-control);
    font: var(--cuttle-font-weight-strong) var(--cuttle-font-size-md) / 1.25rem var(--cuttle-font-family);
    transition: background-color var(--cuttle-duration-fast) var(--cuttle-easing),
      border-color var(--cuttle-duration-fast) var(--cuttle-easing);
  }
  ::slotted(svg) { width: 20px; height: 20px; }
  [data-size="small"] { min-width: 64px; padding: 3px ${space(7)}; font-size: var(--cuttle-font-size-sm); font-weight: 400; line-height: 1rem; }
  [data-size="large"] { padding: ${space(8)} ${space(15)}; font-size: var(--cuttle-font-size-lg); line-height: 1.375rem; }
  [data-icon-only] { min-width: 32px; padding: ${space(5)}; }
  [data-icon-only][data-size="small"] { min-width: 24px; padding: 1px; }
  [data-icon-only][data-size="large"] { min-width: 40px; padding: ${space(7)}; }
  [data-icon-only] [part="label"] { display: flex; }
  [data-icon-only][data-size="large"] ::slotted(svg) { width: 24px; height: 24px; }

  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="solid"][data-intent="neutral"] { border-color: var(--cuttle-color-border); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"], [data-variant="text"] { color: var(--cuttle-intent-text); }
  [data-variant="outline"] { border-color: ${mix("var(--cuttle-intent-text)", "60%")}; }
  [data-variant="outline"][data-intent="neutral"] { border-color: var(--cuttle-color-border); }

  @media (hover: hover) {
    [data-variant="solid"]:hover { background-color: var(--cuttle-intent-hover); }
    [data-variant="solid"][data-intent="neutral"]:hover { border-color: ${mix(TOWARD, "8%", "var(--cuttle-color-border)")}; }
    [data-variant="soft"]:hover { background-color: ${mix("var(--cuttle-on-intent-soft)", "8%", "var(--cuttle-intent-soft)")}; }
    [data-variant="text"]:hover { background-color: var(--_bar-hover, ${mix("var(--cuttle-intent-text)", "calc(4% * var(--cuttle-color-tint-scale))")}); }
    [data-variant="outline"]:hover { border-color: var(--cuttle-intent-text); }
  }
  ${pressedCss({ solid: "45%", soft: "20%", tint: "16%" })}
  [part="base"][data-variant="solid"][data-intent="neutral"]${HELD} { background-color: ${ink("12%", "var(--cuttle-intent)")}; }
  [part="base"]:focus-visible { box-shadow: inset 0 0 0 1px var(--cuttle-color-surface); }

  ${extraSmall({ side: 5, weight: 400 })}
  [part="base"]:disabled { border-color: ${ink("14%")}; color: ${ink("30%")}; }
  /* Twice, to win from an active one. */
  [part="base"]:is([data-variant="solid"], [data-variant="soft"]):disabled:disabled { background-color: ${ink("7%")}; }
  [data-variant="text"]:disabled { border-color: transparent; }
  @media (prefers-reduced-motion: reduce) { [part="base"] { transition: none; } }
`;
