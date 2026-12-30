/** The player of the themes, in two kinds: attached to an edge of the page, or a card that floats. */
import { space } from "../internal/css.js";

/** A bar of 32px. Goes after its normal size. */
const skinny = `
  [data-size="small"] { --_player-icon: 16px; --_thumb: 12px; }
  [data-size="small"] [part="bar"] {
    gap: ${space(6)};
    min-height: calc(32px - var(--_edge, 0px));
    padding: 0 ${space(8)};
    font-size: 0.75rem;
    line-height: 1rem;
  }
`;

/** With a line at its top, which does not make it higher when it is skinny. */
export const attachedPlayer = (line: string): string => `
  [part="base"] { --_edge: var(--cuttle-border-width); border-top: ${line}; }
  ${skinny}
`;
/** A card, away from the edges of the page. `away` is how far, in pixels. */
export const floatingPlayer = ({ away, round }: { away: number; round: number }): string => `
  :host { padding: 0 ${space(away)} ${space(away)}; }
  [part="base"] { border-radius: ${round}px; }
  [part="form"] { padding: ${space(16)} ${space(16)} ${space(12)}; }
  ${skinny}
  [data-size="small"] { border-radius: 16px; }
`;
