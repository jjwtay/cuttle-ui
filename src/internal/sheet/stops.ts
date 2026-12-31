/** The heights that a sheet stops at. Has no DOM, so that it can be tested by itself. */

/** `20 50 95` are percentages of the room, and `96px` is in pixels. */
export const stopsFrom = (text: string): readonly string[] =>
  text.split(/[\s,]+/).filter((stop) => /^\d+(?:\.\d+)?(?:px|%)?$/.test(stop));

/** How high a stop is in pixels, in a room of this height. */
export const pixelsOf = (stop: string, room: number): number => {
  const size = Number.parseFloat(stop) || 0;
  return stop.endsWith("px") ? Math.min(size, room) : (Math.min(size, 100) / 100) * room;
};
/** The same for CSS. */
export const cssOf = (stop: string): string =>
  stop.endsWith("px") ? stop : `${Number.parseFloat(stop) || 0}%`;

/** Which of them is the nearest to a height in pixels. */
export const nearestTo = (height: number, stops: readonly string[], room: number): number => {
  const far = stops.map((stop) => Math.abs(pixelsOf(stop, room) - height));
  return Math.max(0, far.indexOf(Math.min(...far)));
};
