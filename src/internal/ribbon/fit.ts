/** Which groups of a ribbon get smaller, so that all of them fit beside each other. */

/** `0` is all of it, `1` is without the texts of its small commands, and `2` is one button. */
export type Level = 0 | 1 | 2;

/** A group: how wide it is at each level, and whether it is the last to get smaller. */
export interface Fitting {
  readonly widths: readonly [number, number, number];
  readonly keep: boolean;
}

/** From the end, and first only the texts of all of them. No further than is needed. */
export const levelsFor = (groups: readonly Fitting[], room: number): readonly Level[] => {
  const levels: Level[] = groups.map(() => 0);
  const width = (): number =>
    groups.reduce((sum, { widths }, index) => sum + widths[levels[index] ?? 0], 0);
  const places = [...groups.keys()].toReversed();
  for (const keep of [false, true])
    for (const level of [1, 2] as const)
      for (const place of places) {
        // The browser gives a part of a pixel to one of them.
        if (width() < room + 1) return levels;
        const group = groups[place];
        if (group?.keep === keep && group.widths[level] < group.widths[levels[place] ?? 0])
          levels[place] = level;
      }
  return levels;
};
