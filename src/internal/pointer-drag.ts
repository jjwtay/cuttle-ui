/** Tells a drag from a press, and follows it: after a few pixels, or with a finger after holding still. */

/** What happens on the way. */
export interface DragSteps {
  /** It is a drag now, and not a press any longer. */
  readonly start: () => void;
  /** Where the pointer is, in the window. */
  readonly move: (x: number, y: number) => void;
  /** Whether it was let go. Otherwise the reader has stopped it. */
  readonly end: (isDropped: boolean) => void;
}

/** Less than this is a press, in pixels. A finger is less steady. */
export const STILL = 4;
export const STILL_FINGER = 8;
/** How long a finger holds something to lift it. Before that it scrolls. In milliseconds. */
const HOLD = 350;

const stop = (event: Event): void => {
  event.stopPropagation();
  // A checkbox would still change.
  event.preventDefault();
};
/** Letting go also sends a click, which would be a press. It comes right after it. */
export const ignoreClick = (): void => {
  addEventListener("click", stop, { capture: true });
  setTimeout(() => removeEventListener("click", stop, { capture: true }));
};
/**
 * After a drag that was stopped, the pointer is still down, and letting it go is not a press either.
 * It can also be let go outside the window, so what is pressed next counts again.
 */
export const ignoreRelease = (): void => {
  const waiting = new AbortController();
  const options = { capture: true, once: true, signal: waiting.signal };
  addEventListener("pointerup", ignoreClick, options);
  addEventListener("pointerdown", () => waiting.abort(), options);
};

/** See the top of the file. */
export class PointerDrag {
  #isOn = false;
  #finish: ((isDropped: boolean) => void) | undefined;

  /** Whether something is being dragged now. */
  get isOn(): boolean {
    return this.#isOn;
  }
  /**
   * For `touchmove`: the page does not scroll during a drag. It has to listen before the finger comes,
   * because a browser does not ask any longer after that.
   */
  readonly touchMoved = (event: Event): void => {
    if (this.#isOn && event.cancelable) event.preventDefault();
  };

  /** Stops it, as Escape does. */
  stop(): void {
    this.#finish?.(false);
  }

  /** Waits for a drag after a press. `holds` is for a finger, on something that also scrolls. */
  begin(from: PointerEvent, steps: DragSteps, { holds }: { readonly holds: boolean }): void {
    this.stop();
    const running = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (isDropped: boolean): void => {
      running.abort();
      clearTimeout(timer);
      this.#finish = undefined;
      const wasOn = this.#isOn;
      this.#isOn = false;
      if (!wasOn) return;
      if (!isDropped) ignoreRelease();
      steps.end(isDropped);
    };
    this.#finish = finish;
    const lift = (): void => {
      this.#isOn = true;
      steps.start();
    };
    if (holds) timer = setTimeout(lift, HOLD);

    // On the window, so that it is before a popup, which would also close with Escape.
    const listen = <Name extends keyof WindowEventMap>(
      name: Name,
      handle: (event: WindowEventMap[Name]) => void,
    ): void => addEventListener(name, handle, { capture: true, signal: running.signal });
    listen("pointermove", ({ pointerId, clientX, clientY }) => {
      if (pointerId !== from.pointerId) return;
      if (!this.#isOn) {
        const far = Math.hypot(clientX - from.clientX, clientY - from.clientY);
        if (far <= (holds ? STILL_FINGER : STILL)) return;
        if (holds) {
          finish(false);
          return;
        }
        lift();
      }
      steps.move(clientX, clientY);
    });
    listen("pointerup", ({ pointerId }) => {
      if (pointerId !== from.pointerId) return;
      if (this.#isOn) ignoreClick();
      finish(true);
    });
    listen("pointercancel", () => finish(false));
    listen("blur", ({ target }) => target === window && finish(false));
    listen("keydown", (event) => {
      if (!this.#isOn || event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      finish(false);
    });
    // Holding also opens a menu of the browser, and moving would select text or drag a link.
    listen("contextmenu", (event) => {
      if (holds) event.preventDefault();
      else finish(false);
    });
    for (const name of ["selectstart", "dragstart"] as const)
      addEventListener(name, (event) => event.preventDefault(), {
        capture: true,
        signal: running.signal,
      });
  }
}
