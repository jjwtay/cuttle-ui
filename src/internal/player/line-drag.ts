/** Moves a handle along a line of time with the mouse or a finger. */

/** What can be moved: the clock, and the two edges of the period. */
export type Handle = "time" | "start" | "end";

/** What a line shows. */
export interface Span {
  readonly from: number;
  readonly to: number;
}
/** What happens with a handle. */
export interface DragHost {
  /** Where it is. */
  readonly timeOf: (handle: Handle) => number;
  readonly move: (handle: Handle, time: number) => void;
  /** It was let go. */
  readonly done: (handle: Handle) => void;
}

/** How far a press on a mark may tremble before it is a drag, in pixels. */
const TREMBLE = 4;

interface Drag extends Span {
  readonly handle: Handle;
  readonly line: HTMLElement;
  /** How far the pointer is from the middle of the handle, as time. */
  readonly off: number;
  /** Where the press on a mark was, until the pointer has gone away from there. */
  readonly pressed: number | undefined;
}

/** See the top of the file. A line has `[data-handle]` in it, with a range input for the keyboard. */
export class LineDrag {
  readonly #host: DragHost;
  #drag: Drag | undefined;

  constructor(host: DragHost) {
    this.#host = host;
  }

  /** What is being moved now. */
  get handle(): Handle | undefined {
    return this.#drag?.handle;
  }

  /** A press on the line takes the handle that is there, or brings the clock there. */
  begin(event: PointerEvent, span: Span): void {
    if (event.button !== 0) return;
    // The browser would take the focus away again.
    event.preventDefault();
    const line = event.currentTarget as HTMLElement;
    const target = event.target as Element;
    const at = timeAt(event, line, span);
    const held = target.closest<HTMLElement>("[data-handle]");
    const handle = (held?.dataset["handle"] ?? "time") as Handle;
    const mark = held ? undefined : target.closest<HTMLElement>("[data-time]")?.dataset["time"];
    this.#drag = {
      ...span,
      handle,
      line,
      off: held ? at - this.#host.timeOf(handle) : 0,
      pressed: mark === undefined ? undefined : event.clientX,
    };
    line.setPointerCapture(event.pointerId);
    line
      .querySelector<HTMLElement>(`[data-handle="${handle}"] input`)
      ?.focus({ preventScroll: true });
    if (!held) this.#host.move("time", mark === undefined ? at : Number(mark));
  }
  /** For `pointermove`. */
  readonly moved = (event: PointerEvent): void => {
    const drag = this.#drag;
    if (!drag) return;
    const { handle, line, off, pressed } = drag;
    if (pressed !== undefined && Math.abs(event.clientX - pressed) < TREMBLE) return;
    this.#drag = { ...drag, pressed: undefined };
    this.#host.move(handle, timeAt(event, line, drag) - off);
  };
  /** For `pointerup` and `pointercancel`. */
  readonly ended = (): void => {
    const drag = this.#drag;
    this.#drag = undefined;
    if (drag) this.#host.done(drag.handle);
  };
}

const timeAt = ({ clientX }: PointerEvent, line: HTMLElement, { from, to }: Span): number => {
  const { left, width } = line.getBoundingClientRect();
  const part = width === 0 ? 0 : (clientX - left) / width;
  return from + (getComputedStyle(line).direction === "rtl" ? 1 - part : part) * (to - from);
};
