/** The names at the end of the lines, instead of a legend. */
import type { ShownSeries } from "./series.js";

/** One of them, and where. */
export interface LineName extends ShownSeries {
  readonly x: number;
  readonly y: number;
}

/** How far a name is from its line, and from the next name. */
const AWAY = 10;
const APART = 18;

/** The names, each beside the end of its line, and none on top of another one. */
export const namesOf = (
  series: readonly ShownSeries[],
  {
    x,
    height,
    isRtl,
    heightAt,
  }: {
    readonly x: number;
    readonly height: number;
    readonly isRtl: boolean;
    /** Where the line of a series ends, or `undefined` when it has none. */
    readonly heightAt: (series: number) => number | undefined;
  },
): readonly LineName[] => {
  const names = series
    .flatMap((one, at) => {
      const y = heightAt(at);
      return y === undefined ? [] : [{ ...one, x: isRtl ? x - AWAY : x + AWAY, y }];
    })
    .toSorted((one, other) => one.y - other.y);
  // Those that are too close go down, and up again where the plot ends.
  let least = Number.NEGATIVE_INFINITY;
  const down = names.map((name) => {
    const y = Math.max(name.y, least);
    least = y + APART;
    return { ...name, y };
  });
  let most = height;
  return down
    .toReversed()
    .map((name) => {
      const y = Math.min(name.y, most);
      most = y - APART;
      return { ...name, y };
    })
    .toReversed();
};
