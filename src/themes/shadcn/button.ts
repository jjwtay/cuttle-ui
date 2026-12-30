/** The button of shadcn/ui, from `button.tsx` in the style `new-york`. */
import { space } from "../../internal/css.js";
import { extraSmall } from "../skinny.js";
import { HELD, pressedCss } from "../pressed.js";

/** The CSS of the button. */
export const button = `
  [part="base"] {
    --_height: 36px;
    --_x: ${space(16)};
    --_x-icon: ${space(12)};
    --_icon: 16px;
    height: var(--_height);
    padding: 0 calc(var(--_x) - var(--cuttle-border-width));
    gap: ${space(8)};
    border: var(--cuttle-border-width) solid transparent;
    border-radius: var(--cuttle-radius-control);
    font: var(--cuttle-font-weight-strong) var(--cuttle-font-size-md) / 1.25rem var(--cuttle-font-family);
    white-space: nowrap;
    transition: all var(--cuttle-duration-fast) var(--cuttle-easing);
  }
  ::slotted(svg) { width: var(--_icon); height: var(--_icon); }
  [data-size="small"] { --_height: 32px; --_x: ${space(12)}; --_x-icon: ${space(10)}; gap: ${space(6)}; }
  [data-size="large"] { --_height: 40px; --_x: ${space(24)}; --_x-icon: ${space(16)}; }
  [data-has-start], [data-has-end] { --_x: var(--_x-icon); }
  [data-icon-only] { width: var(--_height); --_x: 1px; }
  [data-icon-only] [part="label"] { display: flex; }

  [data-variant="solid"] { background-color: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [data-variant="soft"] { background-color: var(--cuttle-intent-soft); color: var(--cuttle-on-intent-soft); }
  [data-variant="outline"], [data-variant="text"] { color: var(--cuttle-intent-text); }
  [data-variant="outline"] {
    padding: 0 var(--_x);
    border-color: var(--cuttle-color-border);
    background: linear-gradient(var(--cuttle-color-field-fill), var(--cuttle-color-field-fill))
      border-box var(--cuttle-color-surface);
    box-shadow: var(--cuttle-shadow-1);
  }
  [data-variant="outline"][data-icon-only] { padding: 0; }

  @media (hover: hover) {
    [data-variant="solid"]:hover {
      background-color: color-mix(in srgb, var(--cuttle-intent) 90%, transparent);
    }
    [data-variant="solid"]:is([data-intent="neutral"], [data-intent="secondary"]):hover {
      background-color: color-mix(in srgb, var(--cuttle-intent) 80%, transparent);
    }
    [data-variant="soft"]:hover {
      background-color: color-mix(in srgb, var(--cuttle-intent-soft) 80%, transparent);
    }
    [data-variant="outline"]:hover, [data-variant="text"]:hover {
      background-color: color-mix(in srgb,
        var(--cuttle-intent-text) calc(4% * var(--cuttle-color-tint-scale)), var(--cuttle-color-surface));
    }
  }

  /* The original has none. */
  ${pressedCss({ solid: "24%", soft: "20%", tint: "16%" })}
  [data-variant="outline"]${HELD} { background-image: none; }
  [part="base"]:focus-visible { border-color: var(--cuttle-focus); }
  ${extraSmall({ side: 7, icon: 12 })}
  /* As the original, which has less room at the sides beside an icon. */
  [data-size="extra-small"][data-size]:is([data-has-start], [data-has-end]) { padding: 0 ${space(5)}; }
  [part="base"]:disabled { opacity: 0.5; }
  @media (prefers-reduced-motion: reduce) {
    [part="base"] { transition: none; }
  }
`;
