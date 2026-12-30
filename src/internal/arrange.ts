/** Calculates where things go in a row or a list while one of them is dragged. */

/** The room that one of them has, in the direction of reading. */
export interface Slot {
  readonly start: number;
  readonly size: number;
}

const endOf = ({ start, size }: Slot): number => start + size;
const middleOf = ({ start, size }: Slot): number => start + size / 2;

/** How far the dragged one goes. It stays between the first and the last one. */
export const limited = (slots: readonly Slot[], from: number, by: number): number => {
  const [first, own, last] = [slots[0], slots[from], slots.at(-1)];
  if (!first || !own || !last) return 0;
  return Math.max(first.start - own.start, Math.min(by, endOf(last) - endOf(own)));
};

/**
 * The place that the dragged one takes. It passes another one when its edge is over the middle of
 * that one, and not its own middle, so that something wide can get to the ends too.
 */
export const placeFor = (slots: readonly Slot[], from: number, by: number): number => {
  const own = slots[from];
  if (!own) return from;
  return slots.filter((one, at) => {
    if (at === from) return false;
    return at < from ? middleOf(one) <= own.start + by : middleOf(one) < endOf(own) + by;
  }).length;
};

/** How far each one goes for another order, which has their old places. The room between them stays. */
export const shiftsTo = (slots: readonly Slot[], order: readonly number[]): readonly number[] => {
  const [first, second] = slots;
  const gap = first && second ? second.start - endOf(first) : 0;
  const shifts = slots.map(() => 0);
  let start = first?.start ?? 0;
  for (const at of order) {
    const slot = slots[at];
    if (!slot) continue;
    shifts[at] = start - slot.start;
    start += slot.size + gap;
  }
  return shifts;
};

/** How close to an edge the pointer has to be, in pixels, and how far it scrolls in a millisecond. */
const NEAR = 40;
const FASTEST = 0.8;
/** After a longer time than this between two frames, it does not jump. In milliseconds. */
const LONGEST = 60;

/** How far to scroll in a millisecond while the pointer is near an edge: more when it is closer. */
export const edgeSpeed = (at: number, from: number, to: number): number => {
  const over = at < from + NEAR ? at - from - NEAR : at > to - NEAR ? at - to + NEAR : 0;
  return (Math.max(-NEAR, Math.min(over, NEAR)) / NEAR) * FASTEST;
};

/** Calls this for each frame, with the time since the last one, until it says that it is done. */
export const eachFrame = (step: (time: number) => boolean): void => {
  let last = performance.now();
  const next = (now: number): void => {
    const time = Math.max(0, Math.min(now - last, LONGEST));
    last = now;
    if (step(time)) requestAnimationFrame(next);
  };
  requestAnimationFrame(next);
};
