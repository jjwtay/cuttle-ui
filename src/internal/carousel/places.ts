/** Where the things in a carousel can stop. Has no DOM, so that it can be tested by itself. */

/** Less than this is the same place, in pixels. */
const SAME = 1;

/**
 * How far it has to scroll for each place to stop, from how far each thing is from the first one,
 * and the furthest that it can scroll. Several of the last ones can end up at the same place.
 */
export const placesOf = (starts: readonly number[], furthest: number): readonly number[] => {
  const places: number[] = [];
  for (const start of starts) {
    const place = Math.max(0, Math.min(start, furthest));
    if (places.length === 0 || place - (places.at(-1) ?? 0) > SAME) places.push(place);
  }
  return places;
};
/** Whether nothing has moved. While it scrolls, a browser gives the same place with another rounding. */
export const areSamePlaces = (before: readonly number[], now: readonly number[]): boolean =>
  before.length === now.length &&
  before.every((place, index) => Math.abs(place - (now[index] ?? Infinity)) < SAME);
/** Which of them is the nearest to how far it is scrolled. */
export const nearestPlace = (places: readonly number[], scrolled: number): number => {
  const far = places.map((place) => Math.abs(place - scrolled));
  return Math.max(0, far.indexOf(Math.min(...far)));
};
