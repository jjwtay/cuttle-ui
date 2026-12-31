/** A slider over the colors that it leads to. */
import { html, live } from "../lit.js";
import { pointed } from "./pointed.js";

/** What it shows, and does. */
export interface RailOptions {
  /** What it is for. Its part is `rail-hue` and so on. */
  readonly name: "hue" | "brightness" | "opacity" | "red" | "green" | "blue";
  readonly label: string;
  readonly max: number;
  readonly unit: string;
  /** Where the handle is, from 0 to 1. */
  readonly at: number;
  /** The colors from its start to its end. */
  readonly colors: string;
  /** The color of the handle. */
  readonly color: string;
  readonly moved: (at: number) => void;
  readonly done: () => void;
}

/** The distance from the end to the middle of the handle, in pixels. */
export const RAIL_EDGE = 10;

/** The slider. */
export const railOf = ({
  name,
  label,
  max,
  unit,
  at,
  colors,
  color,
  moved,
  done,
}: RailOptions): unknown => {
  const follow = pointed({ moved, done, edge: RAIL_EDGE });
  const number = Math.round(at * max);
  const keyed = (event: Event): void => {
    // The browser would send its own event with a value that is not set yet.
    event.stopPropagation();
    moved((event.target as HTMLInputElement).valueAsNumber / max);
  };
  return html`<div
    part="rail rail-${name}"
    style="--_at: ${at}; --_colors: linear-gradient(to right, ${colors}); --_color: ${color}"
    @pointerdown=${follow}
    @pointermove=${follow}
    @pointerup=${follow}
    @pointercancel=${follow}
  >
    <span part="knob"></span>
    <input
      type="range"
      tabindex="0"
      min="0"
      max=${max}
      .value=${live(String(number))}
      aria-label=${label}
      aria-valuetext="${number}${unit}"
      @input=${keyed}
      @change=${(event: Event) => {
        event.stopPropagation();
        done();
      }}
    />
  </div>`;
};
