/** The arc of a meter: two thirds of a circle, that is open at the bottom. */
import { html, svg } from "../lit.js";

/** From the middle at the top to one end. */
const TURN = (Math.PI * 2) / 3;
const RADIUS = 69;
const pointAt = (share: number, radius: number): string => {
  const angle = TURN * (2 * share - 1);
  return `${Math.sin(angle) * radius} ${-Math.cos(angle) * radius}`;
};
const PATH = `M${pointAt(0, RADIUS)}A${RADIUS} ${RADIUS} 0 1 1 ${pointAt(1, RADIUS)}`;

/** The arc, filled up to `share`, with a line at each of `limits`. All go from 0 to 1. */
export const arc = (share: number, limits: readonly number[]): unknown =>
  html`<svg viewBox="-80 -80 160 124" aria-hidden="true">
    <path part="track" d=${PATH} />
    <path
      part="fill"
      ?hidden=${share === 0}
      d=${PATH}
      pathLength="100"
      stroke-dasharray="${share * 100} 200"
    />
    ${limits.map(
      (limit) => svg`<path part="limit" d="M${pointAt(limit, 60)}L${pointAt(limit, 78)}" />`,
    )}
  </svg>`;
