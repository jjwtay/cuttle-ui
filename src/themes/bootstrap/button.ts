/** The button of Bootstrap. */
import { mix, space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { HELD, pressedCss } from "../pressed.js";

const SHIFT = "var(--cuttle-intent-shift)";

/** The CSS of the button. */
export const button = `
  [part="base"] {
    gap: 0.5em;
    padding: ${space(6)} ${space(12)};
    border: var(--cuttle-border-width) solid transparent;
    border-radius: var(--cuttle-radius-control);
    font: 400 var(--cuttle-font-size-md) / 1.5 var(--cuttle-font-family);
    transition: color 150ms, background-color 150ms, border-color 150ms, box-shadow 150ms;
  }
  ::slotted(svg) { width: 1em; height: 1em; }
  [data-size="small"] { padding: ${space(4)} ${space(8)}; border-radius: 4px; font-size: var(--cuttle-font-size-sm); }
  [data-size="large"] { padding: ${space(8)} ${space(16)}; border-radius: 8px; font-size: var(--cuttle-font-size-lg); }
  [data-icon-only] { padding: ${space(6)}; }
  [data-icon-only] [part="label"] { display: flex; }
  [data-icon-only][data-size="small"] { padding: ${space(4)}; }
  [data-icon-only][data-size="large"] { padding: ${space(8)}; }
  [data-icon-only] ::slotted(svg) { width: 1.5em; height: 1.5em; }

  [data-variant="solid"] {
    border-color: var(--cuttle-intent);
    background-color: var(--cuttle-intent);
    color: var(--cuttle-on-intent);
  }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"] { border-color: var(--cuttle-intent-text); color: var(--cuttle-intent-text); }
  [data-variant="text"] { color: var(--cuttle-intent-text); text-decoration: underline; }

  @media (hover: hover) {
    [data-variant="solid"]:hover {
      border-color: ${mix(SHIFT, "20%", "var(--cuttle-intent)")};
      background-color: ${mix(SHIFT, "15%", "var(--cuttle-intent)")};
    }
    [data-variant="soft"]:hover { background-color: ${mix("var(--cuttle-on-intent-soft)", "10%", "var(--cuttle-intent-soft)")}; }
    [data-variant="outline"]:hover {
      border-color: var(--cuttle-intent);
      background-color: var(--cuttle-intent);
      color: var(--cuttle-on-intent);
    }
    [data-variant="text"]:hover { color: ${mix("var(--cuttle-color-on-surface)", "20%", "var(--cuttle-intent-text)")}; }
  }
  ${pressedCss({ solid: "24%", soft: "20%", tint: "18%" })}
  [data-variant="solid"]${HELD} { border-color: ${mix(SHIFT, "25%", "var(--cuttle-intent)")}; }
  /* Filled like the solid one, as when the mouse is over it, and then darker. */
  [data-variant="outline"]${HELD} {
    border-color: ${mix(SHIFT, "25%", "var(--cuttle-intent)")};
    background-color: ${mix(SHIFT, "20%", "var(--cuttle-intent)")};
    color: var(--cuttle-on-intent);
  }
  ${extraSmall({ side: 7 })}
  [part="base"]:disabled { opacity: 0.65; }
  @media (prefers-reduced-motion: reduce) { [part="base"] { transition: none; } }
`;
