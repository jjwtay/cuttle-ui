/** Fingers and mice for the browser tests. Not every browser can make a real touch in a test. */

interface Way {
  readonly x?: number;
  readonly y?: number;
  /** Whether it is let go at the end. Default: yes. */
  readonly letGo?: boolean;
}
const STEPS = 6;

const middleOf = (element: Element): { readonly x: number; readonly y: number } => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};
const send = (element: Element, type: string, points: readonly object[]): boolean =>
  element.dispatchEvent(
    Object.assign(new Event(type, { bubbles: true, cancelable: true, composed: true }), {
      touches: points,
    }),
  );
/** Longer than what counts for the speed at the end. */
const pause = (time = 100): Promise<void> => new Promise((done) => setTimeout(done, time));

/** Drags with a finger, and stands still before letting go. Says whether the browser was to scroll. */
export const swipe = async (
  element: Element,
  { x = 0, y = 0, letGo = true }: Way,
): Promise<{ readonly scrolls: boolean }> => {
  const from = middleOf(element);
  const at = (part: number): object => ({ clientX: from.x + x * part, clientY: from.y + y * part });
  send(element, "touchstart", [at(0)]);
  let scrolls = true;
  for (let step = 1; step <= STEPS; step++)
    scrolls = send(element, "touchmove", [at(step / STEPS)]) && scrolls;
  await pause();
  send(element, "touchmove", [at(1)]);
  if (letGo) send(element, "touchend", []);
  // The click that a browser sends then is ignored, and the next one counts again.
  await pause(0);
  return { scrolls };
};
/** Lets go of what `swipe` still holds. */
export const letGo = (element: Element): void => void send(element, "touchend", []);
/** A quick movement that is let go on the way. */
export const flick = async (element: Element, { x = 0, y = 0 }: Way): Promise<void> => {
  const from = middleOf(element);
  const at = (part: number): object => ({ clientX: from.x + x * part, clientY: from.y + y * part });
  send(element, "touchstart", [at(0)]);
  for (let step = 1; step <= 4; step++) {
    send(element, "touchmove", [at(step / 4)]);
    await pause(10);
  }
  send(element, "touchend", []);
  await pause(0);
};

const point = (element: Element | Window, type: string, x: number, y: number): boolean =>
  element.dispatchEvent(
    new PointerEvent(type, {
      clientX: x,
      clientY: y,
      bubbles: true,
      cancelable: true,
      composed: true,
      pointerType: "mouse",
      button: 0,
    }),
  );
/** Drags with a mouse, and stands still before letting go. */
export const dragMouse = async (element: Element, { x = 0, y = 0 }: Way): Promise<void> => {
  const from = middleOf(element);
  point(element, "pointerdown", from.x, from.y);
  for (let step = 1; step <= STEPS; step++)
    point(element, "pointermove", from.x + (x * step) / STEPS, from.y + (y * step) / STEPS);
  await pause();
  point(element, "pointermove", from.x + x, from.y + y);
  point(element, "pointerup", from.x + x, from.y + y);
  // What a browser sends after it.
  element.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, composed: true }),
  );
  await pause(0);
};
