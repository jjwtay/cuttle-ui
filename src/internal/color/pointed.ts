/** Follows a pointer that is down on something, from 0 to 1 in both directions. */

/** What happens on the way. */
export interface PointedSteps {
  readonly moved: (x: number, y: number) => void;
  /** It was let go, or taken away. */
  readonly done: () => void;
  /** How far the ends are from the edge at both sides, in pixels. */
  readonly edge?: number;
}

const clamp = (number: number): number => Math.min(1, Math.max(0, number));

/** For `pointerdown`, `pointermove`, `pointerup` and `pointercancel`. */
export const pointed =
  ({ moved, done, edge = 0 }: PointedSteps): ((event: PointerEvent) => void) =>
  (event) => {
    const box = event.currentTarget as HTMLElement;
    if (event.type === "pointerdown") {
      if (event.button !== 0) return;
      // The browser would take the focus away again.
      event.preventDefault();
      box.setPointerCapture(event.pointerId);
      box.querySelector("input")?.focus({ preventScroll: true });
    } else if (!box.hasPointerCapture(event.pointerId)) return;
    if (event.type === "pointercancel") {
      done();
      return;
    }
    const { left, top, width, height } = box.getBoundingClientRect();
    moved(
      clamp((event.clientX - left - edge) / Math.max(1, width - 2 * edge)),
      clamp((event.clientY - top) / Math.max(1, height)),
    );
    if (event.type === "pointerup") done();
  };
