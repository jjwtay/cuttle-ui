/** What makes an app take less room, which is the same in every theme except for a few sizes. */
import { space } from "../internal/css.js";

/** What differs between the themes, in pixels. */
interface ExtraSmallOptions {
  /** The room at both sides of the text, next to the border of 1px. */
  readonly side: number;
  readonly icon?: number;
  /** Default: that of the other sizes. */
  readonly weight?: number;
}

/**
 * The extra small size of a button and a toggle: 24px high, the smallest that WCAG 2.2 AA allows.
 * It grows when the reader has larger text. Goes after the other sizes.
 */
export const extraSmall = ({ side, icon = 16, weight }: ExtraSmallOptions): string => `
  [data-size="extra-small"][data-size] {
    gap: ${space(4)};
    min-width: 24px;
    height: auto;
    min-height: 24px;
    padding: 0 ${space(side)};
    font-size: 0.75rem;
    line-height: 1rem;
    ${weight ? `font-weight: ${weight};` : ""}
  }
  [data-size="extra-small"][data-icon-only] { width: 24px; padding: 0; }
  [data-size="extra-small"][data-size] ::slotted(svg) { width: ${icon}px; height: ${icon}px; margin-inline: 0; }
`;

/** An app bar of 32px. Goes after its normal size. */
export const skinnyBar = `
  [part="base"][data-size="small"] { gap: ${space(4)}; min-height: 32px; padding: 0 ${space(8)}; }
  [data-size="small"] [part="title"] { margin-inline-end: ${space(8)}; font-size: 0.8125rem; line-height: 1.25rem; }
  [data-size="small"] :is([part="content"], [part="end"]) { gap: 2px; }
`;
