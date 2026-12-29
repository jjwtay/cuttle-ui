/** The slider: a number, or a range between two, chosen by moving a handle. */
import { space } from "../css.js";
import type { ControlSize } from "../form/field.js";
import { FormControl } from "../form/form-control.js";
import type { Problem } from "../form/form-control.js";
import { intentStylesFor } from "../intents.js";
import { html, live, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";
import { percentOf, snap } from "./steps.js";
import type { Scale } from "./steps.js";

const base = `
  ${intentStylesFor("primary")}
  /* A quiet gray would not show enough where it is. */
  :host([intent="neutral"]) { --cuttle-intent: var(--cuttle-intent-text); --cuttle-on-intent: var(--cuttle-color-surface); }
  :host { display: block; }
  [part="base"] {
    --_thumb: 20px;
    --_track: 4px;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.5;
  }
  [part="header"] { display: flex; gap: ${space(8)}; justify-content: space-between; }
  [part="header"][hidden], [part="help"][hidden] { display: none; }
  [part="value"] { font-variant-numeric: tabular-nums; }
  [part="control"] {
    position: relative;
    height: max(24px, var(--_thumb));
    margin-inline: calc(var(--_thumb) / 2);
    cursor: pointer;
    /* A finger that moves up or down still scrolls the page. */
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
  }
  [part="track"], [part="fill"] {
    position: absolute;
    top: 50%;
    height: var(--_track);
    border-radius: 99px;
    translate: 0 -50%;
  }
  [part="track"] {
    inset-inline: calc(var(--_thumb) / -2);
    background-color: color-mix(in srgb, var(--cuttle-intent-text) 30%, var(--cuttle-color-surface));
  }
  [part="fill"] {
    inset-inline-start: var(--_low);
    inset-inline-end: calc(100% - var(--_high));
    background-color: var(--cuttle-intent-text);
  }
  [part="base"]:not([data-range]) [part="fill"] { inset-inline-start: calc(var(--_thumb) / -2); }
  [part~="thumb"] {
    box-sizing: border-box;
    position: absolute;
    top: 50%;
    inset-inline-start: var(--_at);
    width: var(--_thumb);
    height: var(--_thumb);
    margin-inline-start: calc(var(--_thumb) / -2);
    border-radius: 50%;
    background-color: var(--cuttle-intent-text);
    translate: 0 -50%;
  }
  [part~="thumb"]:has(input:focus) { z-index: 1; }
  [part~="thumb"]:has(input:focus-visible) {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }
  [part="effects"] { position: absolute; inset: -10px; overflow: hidden; border-radius: 50%; color: var(--cuttle-intent-text); pointer-events: none; }
  [part="help"] { color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; }
  [data-invalid] [part="help"] { color: var(--cuttle-color-danger-text); }
  [data-disabled] [part="control"] { cursor: default; }
`;
const forcedColors = `
  [part="track"] { border: 1px solid ButtonBorder; background: Canvas; }
  [part="fill"] { forced-color-adjust: none; background: Highlight; }
  [part~="thumb"] { forced-color-adjust: none; border: 2px solid ButtonText; background: ButtonFace; }
  [part~="thumb"]:has(input:focus-visible) { outline: 2px solid Highlight; outline-offset: 2px; }
  [data-disabled] { color: GrayText; opacity: 1; }
  [data-disabled] [part~="thumb"] { border-color: GrayText; }
  [data-disabled] [part="fill"] { background: GrayText; }
  [part="effects"] { display: none; }
`;

type Handle = "value" | "end";

/**
 * A slider. With `end` it has two handles, and its form gets both numbers under the same name.
 *
 * Events: `input` while it moves, and `change` when it is let go.
 * Slots: `label` and `help`, for texts with markup.
 * Parts: `base`, `header`, `label`, `value`, `control`, `track`, `fill`, `thumb`, `effects` and
 * `help`.
 */
export class CuttleSlider extends FormControl {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    value: { type: Number },
    end: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    unit: {},
    showValue: { type: Boolean, attribute: "show-value" },
    startLabel: { attribute: "start-label" },
    endLabel: { attribute: "end-label" },
    size: { reflect: true, useDefault: true },
    intent: { reflect: true, useDefault: true },
  };

  /** Its name for the reader. */
  declare label: string;
  /** The number, or the lower one of two. Default: `min`. */
  declare value: number;
  /** The higher one of two. Without it there is only one handle. */
  declare end: number | undefined;
  /** Default: 0. */
  declare min: number;
  /** Default: 100. */
  declare max: number;
  /** Default: 1. */
  declare step: number;
  /** What the number is of, such as ` km`. It follows the number. */
  declare unit: string;
  /** Whether the number is shown. */
  declare showValue: boolean;
  /** The name of the lower handle for a screen reader. Default: `From`. */
  declare startLabel: string;
  /** The name of the higher handle for a screen reader. Default: `To`. */
  declare endLabel: string;
  /** Default: `medium`. */
  declare size: ControlSize;
  /** Default: `primary`. */
  declare intent: Intent;

  protected override readonly component = "slider";
  protected override readonly componentStyles = { base, forcedColors };
  #dragged: { readonly handle: Handle; readonly from: number } | undefined;

  constructor() {
    super();
    this.label = "";
    this.value = Number.NaN;
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.unit = "";
    this.showValue = false;
    this.startLabel = "From";
    this.endLabel = "To";
    this.size = "medium";
    this.intent = "primary";
  }

  get #scale(): Scale {
    return { min: this.min, max: this.max, step: this.step };
  }
  get #isRange(): boolean {
    return typeof this.end === "number" && !Number.isNaN(this.end);
  }
  /** The numbers that it shows: the lower one, and the higher one if there is one. */
  get #numbers(): readonly [number, number | undefined] {
    const low = snap(Number.isNaN(this.value) ? this.min : this.value, this.#scale);
    return [low, this.#isRange ? Math.max(low, snap(this.end ?? 0, this.#scale)) : undefined];
  }

  protected override formValue(): FormData | string | null {
    const [low, high] = this.#numbers;
    if (high === undefined) return String(low);
    if (!this.name) return null;
    const data = new FormData();
    data.append(this.name, String(low));
    data.append(this.name, String(high));
    return data;
  }
  /** It always has a value. */
  protected override problem(): Problem | undefined {
    return undefined;
  }
  protected override resetValue(): void {
    const read = (name: Handle): number => Number.parseFloat(this.getAttribute(name) ?? "");
    this.value = read("value");
    if (this.#isRange) this.end = read("end");
  }
  /** Called by the browser to bring back the value, for example after going back. */
  formStateRestoreCallback(state: unknown): void {
    if (typeof state === "string") this.value = Number(state);
    else if (state instanceof FormData) {
      const [low, high] = state.getAll(this.name).map(Number);
      this.value = low ?? Number.NaN;
      this.end = high;
    }
  }

  protected override render(): unknown {
    const { label, shownError: error } = this;
    const [low, high] = this.#numbers;
    const text = (value: number): string => `${value.toLocaleString(this.#language)}${this.unit}`;
    const at = (value: number): string => `${percentOf(value, this.#scale)}%`;
    const thumb = (handle: Handle, value: number, limits: Partial<Scale>, name: string): unknown =>
      html`<span
        part="thumb${handle === "end" ? " thumb-end" : ""}"
        style="--_at: ${at(value)}"
        data-handle=${handle}
        ><span part="effects"></span
        ><input
          type="range"
          id=${handle}
          min=${limits.min ?? this.min}
          max=${limits.max ?? this.max}
          step=${this.step}
          .value=${live(String(value))}
          aria-label=${name || nothing}
          aria-valuetext=${text(value)}
          aria-describedby="help"
          aria-invalid=${String(error !== "")}
          ?disabled=${this.isDisabled}
          @input=${this.#keyed}
          @change=${this.#changed}
      /></span>`;
    const name = this.getAttribute("aria-label") ?? this.slotText.read("label", label);
    return html`<div
      part="base"
      data-size=${this.size}
      ?data-range=${high !== undefined}
      ?data-invalid=${error !== ""}
      ?data-disabled=${this.isDisabled}
    >
      <div part="header" ?hidden=${label === "" && !this.slotText.has("label") && !this.showValue}>
        <span part="label" aria-hidden=${this.slotText.isInteractive("label") ? nothing : "true"}
          >${this.labelSlot(label)}</span
        >
        <span part="value" aria-hidden="true"
          >${this.showValue ? text(low) + (high === undefined ? "" : ` – ${text(high)}`) : nothing}</span
        >
      </div>
      <div
        part="control"
        style="--_low: ${at(low)}; --_high: ${at(high ?? low)}"
        @pointerdown=${this.#pressed}
        @pointermove=${this.#moved}
        @pointerup=${this.#released}
        @pointercancel=${this.#released}
      >
        <span part="track"></span>
        <span part="fill"></span>
        ${
          high === undefined
            ? thumb("value", low, {}, name)
            : [
                thumb("value", low, { max: high }, `${name} ${this.startLabel}`.trim()),
                thumb("end", high, { min: low }, `${name} ${this.endLabel}`.trim()),
              ]
        }
      </div>
      ${this.helpArea()}
    </div>`;
  }
  get #language(): string | undefined {
    return this.closest("[lang]")?.getAttribute("lang") || undefined;
  }

  #set(handle: Handle, wanted: number): boolean {
    const [low, high] = this.#numbers;
    const snapped = snap(wanted, this.#scale);
    const next =
      high === undefined
        ? snapped
        : handle === "value"
          ? Math.min(snapped, high)
          : Math.max(snapped, low);
    if (next === (handle === "value" ? low : high)) return false;
    this[handle] = next;
    return true;
  }

  readonly #keyed = (event: Event): void => {
    // The browser would send its own event with a value that is not set yet.
    event.stopPropagation();
    const input = event.target as HTMLInputElement;
    if (this.#set(input.id as Handle, input.valueAsNumber)) this.announce("input");
  };
  readonly #changed = (): void => this.announce("change");

  /** The number under the mouse or the finger. */
  #numberAt({ clientX }: PointerEvent): number {
    const control = this.shadowRoot?.querySelector('[part="control"]');
    if (!control) return this.min;
    const { left, width } = control.getBoundingClientRect();
    const part = width === 0 ? 0 : (clientX - left) / width;
    const { min, max } = this;
    return min + (getComputedStyle(this).direction === "rtl" ? 1 - part : part) * (max - min);
  }
  readonly #pressed = (event: PointerEvent): void => {
    if (event.button !== 0 || this.isDisabled) return;
    // The browser would take the focus away again.
    event.preventDefault();
    const wanted = this.#numberAt(event);
    const [low, high = low] = this.#numbers;
    // The nearest handle. When both are at the same place, the one on that side.
    const isEnd =
      this.#isRange &&
      (Math.abs(wanted - high) < Math.abs(wanted - low) || (low === high && wanted > high));
    const handle = isEnd ? "end" : "value";
    this.#dragged = { handle, from: isEnd ? high : low };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.shadowRoot?.querySelector<HTMLElement>(`#${handle}`)?.focus({ preventScroll: true });
    if (this.#set(handle, wanted)) this.announce("input");
  };
  readonly #moved = (event: PointerEvent): void => {
    if (this.#dragged && this.#set(this.#dragged.handle, this.#numberAt(event)))
      this.announce("input");
  };
  readonly #released = (): void => {
    const dragged = this.#dragged;
    this.#dragged = undefined;
    if (dragged && this[dragged.handle] !== dragged.from && !Number.isNaN(this[dragged.handle]))
      this.announce("change");
  };
}
