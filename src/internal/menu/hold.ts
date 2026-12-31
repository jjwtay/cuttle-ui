/** Opens something when the reader holds an element down, as on a phone. */
import { ignoreRelease } from "../pointer-drag.js";

/** How long that takes, in milliseconds. */
const HOLD = 500;
/** A finger that moves further than this scrolls, in pixels. */
const STILL = 8;

/** Watches the element with an `id`, in the same document or shadow root, also when it comes later. */
export class Hold {
  readonly #host: Element;
  readonly #open: () => void;
  #watching: AbortController | undefined;
  #holding: AbortController | undefined;

  constructor(host: Element, open: () => void) {
    this.#host = host;
    this.#open = open;
  }

  /** Stops watching. */
  stop(): void {
    this.#watching?.abort();
    this.#holding?.abort();
  }
  /** Watches another one, or none. */
  watch(id: string): void {
    this.stop();
    if (!id) return;
    this.#watching = new AbortController();
    this.#host.getRootNode().addEventListener("pointerdown", (event) => this.#pressed(event, id), {
      signal: this.#watching.signal,
    });
  }

  #pressed(event: Event, id: string): void {
    const held = event
      .composedPath()
      .find((one): one is HTMLElement => one instanceof HTMLElement && one.id === id);
    if (!(event instanceof PointerEvent) || event.button !== 0 || !held) return;
    this.#holding?.abort();
    const holding = new AbortController();
    this.#holding = holding;
    const { signal } = holding;
    // Or a phone selects a text, or shows a menu of its own.
    held.style.setProperty("-webkit-touch-callout", "none");
    held.style.setProperty("-webkit-user-select", "none");
    held.style.setProperty("user-select", "none");
    const timer = setTimeout(() => {
      ignoreRelease();
      this.#open();
    }, HOLD);
    signal.addEventListener("abort", () => clearTimeout(timer));
    const stop = (): void => holding.abort();
    addEventListener(
      "pointermove",
      ({ clientX, clientY }) =>
        Math.hypot(clientX - event.clientX, clientY - event.clientY) > STILL && stop(),
      { signal },
    );
    for (const name of ["pointerup", "pointercancel", "blur"])
      addEventListener(name, stop, { signal });
    addEventListener("contextmenu", (menu) => menu.preventDefault(), { signal });
  }
}
