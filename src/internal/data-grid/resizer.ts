/** Lets a reader change a width with a pointer: by dragging, or with one press to start and one to end. */

/** What the resizer tells. */
export interface ResizerOptions {
  /** Shows another width, or the one from before when there is none. */
  readonly preview: (key: string, width: number | undefined) => void;
  /** The reader is done. */
  readonly commit: (key: string, width: number) => void;
}

/** What the reader takes hold of. */
export interface ResizeStart {
  readonly key: string;
  readonly width: number;
  /** `1` when the column gets wider to the right, and `-1` when it does to the left. */
  readonly direction: 1 | -1;
}

const LEAST = 50;
const MOST = 2000;
/** Less than this is a press, and not a drag. */
const STILL = 3;

/** A width that a reader can choose. */
export const usableWidth = (width: number): number =>
  Math.round(Math.max(LEAST, Math.min(MOST, width)));

const stop = (event: Event): void => event.stopPropagation();
/** A press also sends a click, which would sort. It comes right after the press. */
const ignoreClick = (): void => {
  addEventListener("click", stop, { capture: true });
  setTimeout(() => removeEventListener("click", stop, { capture: true }));
};

/** Follows the pointer while a width changes. */
export class Resizer {
  readonly #options: ResizerOptions;
  #running: AbortController | undefined;

  constructor(options: ResizerOptions) {
    this.#options = options;
  }

  /** Stops without a change. */
  stop(): void {
    this.#running?.abort();
    this.#running = undefined;
  }

  /** Starts at the edge of a column. */
  start(from: PointerEvent, { key, width, direction }: ResizeStart): void {
    this.stop();
    const running = new AbortController();
    this.#running = running;
    /** Whether the reader has let go, so that the next press ends it. */
    let isHeld = false;
    const widthAt = ({ clientX }: PointerEvent): number =>
      usableWidth(width + direction * (clientX - from.clientX));
    const cancel = (): void => {
      this.stop();
      this.#options.preview(key, undefined);
    };
    const end = (event: PointerEvent): void => {
      this.stop();
      this.#options.commit(key, widthAt(event));
    };
    const listen = <Name extends keyof DocumentEventMap>(
      name: Name,
      handle: (event: DocumentEventMap[Name]) => void,
    ): void => document.addEventListener(name, handle, { capture: true, signal: running.signal });
    listen("pointermove", (event) => this.#options.preview(key, widthAt(event)));
    listen("pointerup", (event) => {
      ignoreClick();
      if (isHeld) return;
      if (Math.abs(event.clientX - from.clientX) > STILL) end(event);
      else isHeld = true;
    });
    listen("pointerdown", (event) => {
      if (!isHeld) return;
      event.preventDefault();
      event.stopPropagation();
      document.addEventListener("pointerup", ignoreClick, { capture: true, once: true });
      end(event);
    });
    listen("pointercancel", cancel);
    listen("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      cancel();
    });
  }
}
