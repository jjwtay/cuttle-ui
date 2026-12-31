/** A field of colors with two directions. It is two sliders for a screen reader. */
import { html, live } from "../lit.js";
import { pointed } from "./pointed.js";

/** One direction. */
export interface PlaneAxis {
  readonly label: string;
  readonly max: number;
  readonly unit: string;
  /** From 0 to `max`. */
  readonly value: number;
  /** How far an arrow key goes. */
  readonly step: number;
  /** Whether it begins again after the end. */
  readonly isRound?: boolean;
}
/** What it shows, and does. */
export interface PlaneOptions {
  readonly part: "area" | "wheel";
  /** For the arrows to the sides and up and down. */
  readonly axes: readonly [PlaneAxis, PlaneAxis];
  /** Where the handle is, from 0 to 1 from the left and from the top. */
  readonly at: readonly [number, number];
  /** What its colors depend on, as CSS variables. */
  readonly look: string;
  /** The color of the handle. */
  readonly color: string;
  /** The pointer is there. */
  readonly pointedAt: (x: number, y: number) => void;
  /** An axis gets another value. */
  readonly set: (axis: 0 | 1, value: number) => void;
  readonly done: () => void;
}

/** Which axis a key moves, and how many steps. */
const KEYS: Readonly<Record<string, readonly [0 | 1, number]>> = {
  ArrowRight: [0, 1],
  ArrowLeft: [0, -1],
  ArrowUp: [1, 1],
  ArrowDown: [1, -1],
  PageUp: [1, 10],
  PageDown: [1, -10],
  Home: [0, Number.NEGATIVE_INFINITY],
  End: [0, Number.POSITIVE_INFINITY],
};

/** The field. */
export const planeOf = ({
  part,
  axes,
  at: [x, y],
  look,
  color,
  pointedAt,
  set,
  done,
}: PlaneOptions): unknown => {
  const follow = pointed({ moved: pointedAt, done });
  const keyPressed = (event: KeyboardEvent): void => {
    const [axis, steps] = KEYS[event.key] ?? [];
    if (axis === undefined || steps === undefined) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const { value, max, step, isRound } = axes[axis];
    const next = value + steps * step * (event.shiftKey ? 10 : 1);
    const isInside = Number.isFinite(next) && isRound;
    set(axis, isInside ? (next + max) % max : Math.min(max, Math.max(0, next)));
    done();
    // A screen reader reads what has changed.
    (event.currentTarget as HTMLElement).querySelectorAll("input")[axis]?.focus();
  };
  const input = ({ label, max, unit, value }: PlaneAxis, axis: 0 | 1): unknown => {
    const number = Math.round(value);
    return html`<input
      type="range"
      tabindex=${axis === 0 ? 0 : -1}
      min="0"
      max=${max}
      .value=${live(String(number))}
      aria-label=${label}
      aria-valuetext="${number}${unit}"
      aria-orientation=${axis === 0 ? "horizontal" : "vertical"}
      @input=${(event: Event) => {
        event.stopPropagation();
        set(axis, (event.target as HTMLInputElement).valueAsNumber);
      }}
      @change=${(event: Event) => {
        event.stopPropagation();
        done();
      }}
    />`;
  };
  return html`<div
    part=${part}
    style="--_x: ${x}; --_y: ${y}; --_color: ${color}; ${look}"
    @pointerdown=${follow}
    @pointermove=${follow}
    @pointerup=${follow}
    @pointercancel=${follow}
    @keydown=${keyPressed}
  >
    <span part="knob"></span>${input(axes[0], 0)}${input(axes[1], 1)}
  </div>`;
};
