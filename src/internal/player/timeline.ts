/** The timeline of a player that is open: all the time that there is, with the period in it. */
import { html, nothing } from "../lit.js";
import { INTENTS } from "../variables.js";
import type { Intent } from "../variables.js";
import { BARS_HEIGHT } from "./bars.js";
import type { Period } from "./period.js";

/** Something that happened, to show on the timeline. */
export interface PlayerMark {
  /** When, as a timestamp. */
  readonly time: number;
  /** What, for the mouse and for a screen reader. */
  readonly label?: string;
  /** Default: `danger`. */
  readonly intent?: Intent;
}

/** What to draw. */
export interface TimelineView {
  /** All of the time. */
  readonly all: Period;
  readonly period: Period;
  readonly time: number;
  /** Where what shows begins. */
  readonly from: number;
  /** The path of the bars, and how many there are. */
  readonly bars: string;
  readonly count: number;
  readonly marks: readonly PlayerMark[];
  readonly ticks: readonly { readonly time: number; readonly text: string }[];
  /** The handles, each with its slider. */
  readonly start: unknown;
  readonly end: unknown;
  readonly head: unknown;
}

const colorOf = (intent: Intent | undefined): string =>
  `var(--cuttle-color-${intent && INTENTS.includes(intent) ? intent : "danger"}-text)`;

/** How far a time is from the start, for CSS. */
export const partOf = (time: number, { start, end }: Period): string =>
  `${end > start ? Number((((time - start) / (end - start)) * 100).toFixed(4)) : 0}%`;

/** What the timeline has in it. */
export const timeline = ({
  all,
  period,
  time,
  from,
  bars,
  count,
  marks,
  ticks,
  start,
  end,
  head,
}: TimelineView): unknown => {
  const at = (when: number): string => partOf(when, all);
  const drawing = (part: string): unknown =>
    html`<svg part=${part} viewBox="0 0 ${count} ${BARS_HEIGHT}" preserveAspectRatio="none">
      <path d=${bars} />
    </svg>`;
  return html`<div
      part="plot"
      aria-hidden="true"
      style="--_start: ${at(period.start)}; --_end: ${at(period.end)}"
    >
      ${bars ? [drawing("bars"), drawing("bars bars-chosen")] : nothing}
    </div>
    <div
      class="over"
      aria-hidden="true"
      style="--_start: ${at(period.start)}; --_end: ${at(period.end)}; --_at: ${at(time)}; --_from: ${at(from)}"
    >
      <div part="shown"></div>
      <div part="chosen"></div>
    </div>
    ${marks.map(
      ({ time: when, label, intent }) =>
        html`<span
          part="mark"
          aria-hidden="true"
          data-time=${when}
          title=${label ?? nothing}
          style="--_at: ${at(when)}; --_color: ${colorOf(intent)}"
        ></span>`,
    )}
    ${ticks.map(
      ({ time: when, text }) =>
        html`<span part="tick" aria-hidden="true" style="--_at: ${at(when)}">${text}</span>`,
    )}
    ${start}${end}${head}`;
};
