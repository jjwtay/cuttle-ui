/** Opens an element above everything else, beside its anchor, until the reader leaves it. */
import { animationsEnded } from "../animations.js";
import { ignoreRelease } from "../pointer-drag.js";
import { place } from "./position.js";
import type { Align, Box, SafeEdges, Side } from "./position.js";

/** Why a popup closes by itself. */
export type Dismissal = "escape" | "outside";

/** How a popup behaves. */
export interface PopupOptions {
  /** The component. A press inside it is not a press outside the popup. */
  readonly host: HTMLElement;
  /** The element with `popover="manual"`. */
  readonly element: () => HTMLElement | null;
  /** What it is beside. */
  readonly anchor: () => Element | null;
  readonly placement: () => { readonly side: Side; readonly align: Align };
  /** Whether it is at least as wide as its anchor. */
  readonly matchWidth?: boolean;
  /** Whether it covers its anchor instead of being beside it. */
  readonly covers?: () => boolean;
  /** Whether it is at the bottom of the window instead, with the page behind it out of reach. */
  readonly fromBottom?: () => boolean;
  /** Whether a press outside it closes it. Default: true. */
  readonly closesOutside?: boolean;
  readonly dismiss: (reason: Dismissal) => void;
}

/** The popups that are open. Escape only closes the last one. */
const open: Popup[] = [];
const whenKeyPressed = (event: KeyboardEvent): void => {
  const last = open.at(-1);
  if (event.key !== "Escape" || event.isComposing || !last) return;
  // A dialog around the popup stays open.
  event.preventDefault();
  event.stopPropagation();
  last.dismiss("escape");
};

/** The theme sets the distance with this variable on the popup. */
const gapOf = (element: HTMLElement): number =>
  Number.parseFloat(getComputedStyle(element).getPropertyValue("--_gap")) || 0;

/** The edges to keep away from, which `popupBase` has as `scroll-margin`: that is always in pixels. */
const safeEdgesOf = (element: HTMLElement): SafeEdges => {
  const { scrollMarginTop, scrollMarginBottom, scrollMarginLeft } = getComputedStyle(element);
  const [top = 0, bottom = 0, inline = 0] = [
    scrollMarginTop,
    scrollMarginBottom,
    scrollMarginLeft,
  ].map((size) => Number.parseFloat(size) || 0);
  return { top, bottom, inline };
};

/** See `PopupOptions`. */
export class Popup {
  readonly #options: PopupOptions;
  #listeners: AbortController | undefined;

  constructor(options: PopupOptions) {
    this.#options = options;
  }

  /** Whether it is open, and not on its way out. */
  get isOpen(): boolean {
    return this.#listeners !== undefined;
  }
  /** Tells the component that the reader has left it. */
  dismiss(reason: Dismissal): void {
    this.#options.dismiss(reason);
  }

  /** Shows it. */
  open(): void {
    const element = this.#options.element();
    if (this.isOpen || !element) return;
    const listeners = new AbortController();
    this.#listeners = listeners;
    const { signal } = listeners;
    if (open.length === 0) document.addEventListener("keydown", whenKeyPressed, { capture: true });
    open.push(this);
    if (!element.matches(":popover-open")) element.showPopover();
    this.position();
    element.dataset["state"] = "open";

    const again = (event?: unknown): void => {
      // Its own list scrolls without moving it.
      if (!(event instanceof Event && event.target === element)) this.position();
    };
    window.addEventListener("resize", again, { signal });
    window.addEventListener("scroll", again, { signal, capture: true, passive: true });
    const sizes = new ResizeObserver(() => requestAnimationFrame(() => this.isOpen && again()));
    sizes.observe(element);
    signal.addEventListener("abort", () => sizes.disconnect());
    if (this.#options.closesOutside ?? true)
      window.addEventListener(
        "pointerdown",
        (event) => {
          if (event.composedPath().includes(this.#options.host)) return;
          // The page behind it cannot be used, so this only closes it.
          if (this.#options.fromBottom?.()) ignoreRelease();
          this.dismiss("outside");
        },
        { signal, capture: true },
      );
  }

  /** Hides it, after the animation of the theme. */
  async close(): Promise<void> {
    const element = this.#options.element();
    if (!this.isOpen) return;
    this.#listeners?.abort();
    this.#listeners = undefined;
    open.splice(open.indexOf(this), 1);
    if (open.length === 0)
      document.removeEventListener("keydown", whenKeyPressed, { capture: true });
    if (!element) return;
    element.dataset["state"] = "closing";
    await animationsEnded(element);
    if (this.isOpen) return;
    delete element.dataset["state"];
    if (element.matches(":popover-open")) element.hidePopover();
  }

  /** Puts it beside its anchor again. */
  position(): void {
    const { element, anchor, placement, matchWidth, covers, fromBottom } = this.#options;
    const popup = element();
    if (popup && fromBottom?.()) {
      for (const name of ["left", "top", "min-width", "min-height", "max-height"])
        popup.style.removeProperty(name);
      return;
    }
    const around = anchor()?.getBoundingClientRect();
    if (!popup || !around) return;
    const view = { width: document.documentElement.clientWidth, height: window.innerHeight };
    const { style } = popup;
    if (matchWidth) style.minWidth = `${around.width}px`;
    if (covers?.()) {
      style.minWidth = `${around.width}px`;
      style.minHeight = `${around.height}px`;
      this.#put(popup, around, view.height - around.top - 8 - safeEdgesOf(popup).bottom);
      return;
    }
    // Its own size: without the limits of last time, and before an animation scales it.
    const { scrollTop } = popup;
    style.maxHeight = "";
    style.minHeight = "";
    if (!matchWidth) style.minWidth = "";
    const { side, align } = placement();
    const placed = place({
      anchor: around,
      popup: { width: popup.offsetWidth, height: popup.offsetHeight },
      view,
      safe: safeEdgesOf(popup),
      side,
      align,
      gap: gapOf(popup),
    });
    this.#put(popup, placed, placed.maxHeight);
    popup.scrollTop = scrollTop;
    popup.dataset["side"] = placed.side;
    const middle = { x: around.left + around.width / 2, y: around.top + around.height / 2 };
    style.setProperty("--_anchor-x", `${middle.x - placed.left}px`);
    style.setProperty("--_anchor-y", `${middle.y - placed.top}px`);
  }

  #put({ style }: HTMLElement, { left, top }: Pick<Box, "left" | "top">, room: number): void {
    style.left = `${left}px`;
    style.top = `${top}px`;
    style.maxHeight = `${room}px`;
  }
}
