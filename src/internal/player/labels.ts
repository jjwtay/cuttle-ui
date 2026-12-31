/** The texts of the player. */

/** The texts of a player, for another language. */
export interface PlayerLabels {
  readonly play: string;
  readonly pause: string;
  /** While the page waits for data. */
  readonly waiting: string;
  /** The buttons that move the clock. */
  readonly toStart: string;
  readonly toEnd: string;
  readonly back: string;
  readonly forward: string;
  /** The button that lets it start again at the end. */
  readonly loop: string;
  /** Before the speed, and for one that is as fast as real time. */
  readonly speed: string;
  readonly realTime: string;
  /** The sliders. */
  readonly time: string;
  readonly start: string;
  readonly end: string;
  /** Over the two fields. */
  readonly from: string;
  readonly to: string;
  /** The button that opens the player. */
  readonly more: string;
  /** Before how much shows. */
  readonly span: string;
  /** For all of it. */
  readonly all: string;
  /** For the last part of it, with `{length}`. */
  readonly last: string;
  /** For a screen reader, before the marks. */
  readonly marks: string;
}

/** The texts in English. */
export const LABELS: PlayerLabels = {
  play: "Play",
  pause: "Pause",
  waiting: "Loading",
  toStart: "To the start",
  toEnd: "To the end",
  back: "One step back",
  forward: "One step on",
  loop: "Start again at the end",
  speed: "Speed",
  realTime: "Real time",
  time: "Time",
  start: "Start of the period",
  end: "End of the period",
  from: "From",
  to: "To",
  more: "More controls",
  span: "What shows",
  all: "All until now",
  last: "Last {length}",
  marks: "Marks",
};
