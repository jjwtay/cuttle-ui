/** The ripple of Material: a circle that grows from where a button is pressed. */
import type { ThemeBehavior } from "../../internal/theme-registry.js";

const LEAVE_MS = 550;
/** A touch may be the start of scrolling, so wait a little before showing anything. */
const TOUCH_DELAY_MS = 80;

/** Where a ripple starts, inside its layer. */
interface Point {
  readonly x: number;
  readonly y: number;
}

const draw = (layer: HTMLElement, from: Point | undefined, pulsing: boolean): HTMLElement => {
  const { clientWidth: width, clientHeight: height } = layer;
  const { x, y } = from ?? { x: width / 2, y: height / 2 };
  const size = pulsing
    ? Math.sqrt((2 * width ** 2 + height ** 2) / 3)
    : Math.hypot(Math.max(width - x, x) * 2 + 2, Math.max(height - y, y) * 2 + 2);
  const ripple = document.createElement("span");
  ripple.className = pulsing ? "ripple pulsing" : "ripple";
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2}px;top:${y - size / 2}px`;
  ripple.append(document.createElement("span"));
  layer.append(ripple);
  return ripple;
};

const leave = (ripple: HTMLElement | undefined): void => {
  if (!ripple || ripple.classList.contains("leaving")) return;
  ripple.classList.add("leaving");
  setTimeout(() => ripple.remove(), LEAVE_MS);
};

/** How the ripples of a component differ. */
interface RippleOptions {
  /** Whether it always starts in the center. */
  readonly centered?: boolean;
  /** Whether a circle also shows the keyboard focus. Default: true. */
  readonly focus?: boolean;
}

const makeRipple = ({ centered = false, focus = true }: RippleOptions = {}): ThemeBehavior => ({
  attach({ host, effects, signal }) {
    let pressed: HTMLElement | undefined;
    let focused: HTMLElement | undefined;
    let waiting: ReturnType<typeof setTimeout> | undefined;
    /** Not from a component of the same kind inside it, such as a row of a tree in another one. */
    const isOwn = ({ target }: Event): boolean =>
      target instanceof Element && target.closest(host.localName) === host;

    const press = (from?: Point): void => {
      leave(pressed);
      leave(focused);
      focused = undefined;
      pressed = draw(effects, from, false);
    };
    const release = (): void => {
      clearTimeout(waiting);
      leave(pressed);
      pressed = undefined;
    };

    host.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0 || !isOwn(event)) return;
        const box = effects.getBoundingClientRect();
        const from = centered
          ? undefined
          : { x: event.clientX - box.left, y: event.clientY - box.top };
        clearTimeout(waiting);
        if (event.pointerType === "touch") waiting = setTimeout(() => press(from), TOUCH_DELAY_MS);
        else press(from);
      },
      { signal },
    );
    for (const type of ["pointerup", "pointercancel"])
      window.addEventListener(type, release, { signal });
    host.addEventListener("pointerleave", release, { signal });

    host.addEventListener(
      "keydown",
      (event) => {
        if (isOwn(event) && !event.repeat && (event.key === " " || event.key === "Enter")) press();
      },
      { signal },
    );
    host.addEventListener("keyup", release, { signal });
    host.addEventListener(
      "focusin",
      (event) => {
        if (!focus || !isOwn(event)) return;
        if (
          host.matches(":focus-visible") ||
          host.shadowRoot?.activeElement?.matches(":focus-visible")
        )
          focused = draw(effects, undefined, true);
      },
      { signal },
    );
    host.addEventListener(
      "focusout",
      () => {
        release();
        leave(focused);
        focused = undefined;
      },
      { signal },
    );
    signal.addEventListener("abort", () => clearTimeout(waiting));
  },
});

/** Draws a ripple on a press, and a pulsing circle while a button has keyboard focus. */
export const ripple: ThemeBehavior = makeRipple();
/** The same, always from the center, as for a checkbox. */
export const centeredRipple: ThemeBehavior = makeRipple({ centered: true });
/** Only on a press, as for an item of a menu. */
export const pressRipple: ThemeBehavior = makeRipple({ focus: false });
