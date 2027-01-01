/** Starts the examples a few at a time, the nearest to what the reader sees first. */
const AT_ONCE = 4;
/** One that never says that it is ready, such as after an error, only holds up the others this long. */
const LONGEST_MS = 1500;

const waiting = new Map();
let running = 0;

const distanceOf = (element) => {
  const { top, bottom, width } = element.getBoundingClientRect();
  // The page of another component is hidden.
  if (width === 0) return Number.POSITIVE_INFINITY;
  return Math.max(top - innerHeight, -bottom, 0);
};
const next = () => {
  while (running < AT_ONCE && waiting.size > 0) {
    const distances = [...waiting.keys()].map((element) => [distanceOf(element), element]);
    // The first one of those that are as near.
    const [, nearest] = distances.reduce((one, other) => (other[0] < one[0] ? other : one));
    const start = waiting.get(nearest);
    waiting.delete(nearest);
    running += 1;
    const late = new Promise((resolve) => setTimeout(resolve, LONGEST_MS));
    void Promise.race([start(), late]).then(() => {
      running -= 1;
      next();
    });
  }
};
/** Calls `start` when it is the turn of the element. It returns a promise for when it is ready. */
export const inTurn = (element, start) => {
  waiting.set(element, start);
  // Not at once: the element is not in the page yet.
  setTimeout(next);
};
