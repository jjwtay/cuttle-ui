/** Follows a finger or a mouse that drags in one direction, and leaves what goes elsewhere to the browser. */
import { ignoreClick } from "../pointer-drag.js";

/** What it started on, from the inside to the outside. An event only knows it while it happens. */
export type Path = readonly EventTarget[];

/** What happens on the way. Every `way` is in pixels from where it started, to the right or down. */
export interface DragSteps {
  readonly axis: "x" | "y";
  /** Whether a finger does it. Default: yes. */
  readonly byFinger?: boolean;
  /** Whether a mouse can do it too, from what it is on. */
  readonly byMouse: (path: Path) => boolean;
  /** Whether this movement is ours. Otherwise the browser scrolls, or selects a text. */
  readonly may: (way: number, path: Path) => boolean;
  readonly move: (way: number) => void;
  /** It was let go. The speed is in pixels for each millisecond. */
  readonly end: (way: number, speed: number) => void;
}
interface Point {
  readonly clientX: number;
  readonly clientY: number;
}

/**
 * Less than this is a press, in pixels. A browser starts to scroll soon after a finger has moved,
 * so that has to be decided early.
 */
const STILL = { finger: 3, mouse: 5 };
/** Only how fast it was at the very end counts, in milliseconds. */
const LATELY = 80;
/** No finger is faster than this, but a computer that was busy can make it look so. */
const FASTEST = 3;
/** What needs the finger or the mouse for itself. */
const BUSY = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

const isBusy = (path: Path): boolean =>
  path.some((one) => one instanceof Element && one.matches(BUSY));

/** Starts to follow what is dragged on an element. */
export const followDrag = (element: HTMLElement, steps: DragSteps): void => {
  const { axis } = steps;
  let first: { readonly at: Point; readonly path: Path } | undefined;
  let still = STILL.mouse;
  let isOurs = false;
  let trail: readonly { readonly way: number; readonly time: number }[] = [];
  let mouse: AbortController | undefined;

  const begin = (at: Point, path: Path, distance: number): void => {
    mouse?.abort();
    first = isBusy(path) ? undefined : { at, path };
    still = distance;
    isOurs = false;
    trail = [];
  };
  /** Moves it, and says so to the browser and to what is around it. */
  const step = (at: Point, event: Event): void => {
    // Something inside of this one moves already.
    if (event.defaultPrevented) first = undefined;
    if (moves(at, event.timeStamp) && event.cancelable) event.preventDefault();
  };
  const moves = (at: Point, time: number): boolean => {
    if (!first) return false;
    const [x, y] = [at.clientX - first.at.clientX, at.clientY - first.at.clientY];
    const [way, across] = axis === "x" ? [x, y] : [y, x];
    if (!isOurs) {
      if (Math.hypot(way, across) < still) return false;
      if (Math.abs(across) >= Math.abs(way) || !steps.may(way, first.path)) {
        first = undefined;
        return false;
      }
      isOurs = true;
    }
    trail = [...trail.filter((one) => time - one.time < LATELY), { way, time }];
    steps.move(way);
    return true;
  };
  const finish = (): void => {
    const [from, to] = [trail[0], trail.at(-1)];
    const wasOurs = isOurs;
    first = undefined;
    isOurs = false;
    trail = [];
    if (!wasOurs || !from || !to) return;
    ignoreClick();
    const time = to.time - from.time;
    const speed = time > 0 ? (to.way - from.way) / time : 0;
    steps.end(to.way, Math.max(-FASTEST, Math.min(speed, FASTEST)));
  };

  const followFinger = (): void => {
    element.addEventListener(
      "touchstart",
      (event) => {
        const [at, another] = event.touches;
        // With two fingers the reader makes the page larger.
        if (another) finish();
        else if (at) begin(at, event.composedPath(), STILL.finger);
      },
      { passive: true },
    );
    element.addEventListener(
      "touchmove",
      (event) => {
        const [at] = event.touches;
        if (at) step(at, event);
      },
      { passive: false },
    );
    for (const name of ["touchend", "touchcancel"]) element.addEventListener(name, finish);
  };
  if (steps.byFinger ?? true) followFinger();
  element.addEventListener("pointerdown", (event) => {
    const path = event.composedPath();
    if (event.pointerType === "touch" || event.button !== 0 || !steps.byMouse(path)) return;
    begin(event, path, STILL.mouse);
    if (!first) return;
    const running = new AbortController();
    mouse = running;
    const { signal } = running;
    addEventListener("pointermove", (moved) => step(moved, moved), { signal });
    for (const name of ["pointerup", "pointercancel", "blur"])
      addEventListener(
        name,
        () => {
          running.abort();
          finish();
        },
        { signal },
      );
    // Moving would select a text, or drag a link.
    for (const name of ["selectstart", "dragstart"])
      addEventListener(name, (other) => other.preventDefault(), { signal, capture: true });
  });
};
