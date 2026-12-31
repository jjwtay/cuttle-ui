/** The meter: how full, how warm or how far something is, as a bar or as an arc. */
import { writerOf } from "../chart/numbers.js";
import type { ChartFormat } from "../chart/numbers.js";
import { segmentBoxes, segmentLegend } from "../chart/segments.js";
import type { ChartSegment } from "../chart/segments.js";
import { patternDefs } from "../chart/series-look.js";
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import { SlotText } from "../slot-text.js";
import type { Intent } from "../variables.js";
import { arc } from "./arc.js";
import { base, forcedColors } from "./styles.js";

/** A bar, or two thirds of a circle. */
export type MeterShape = "bar" | "arc";

/** From where on something else is true. */
export interface MeterLimit {
  /** The first value that it is true for. */
  readonly from: number;
  /** The color from there on. Default: that of the meter. */
  readonly intent?: Intent;
  /** What it means, such as `Almost full`. The color alone does not say that. */
  readonly label?: string;
}

/** The texts of a meter, for another language. */
export interface MeterLabels {
  /** With `shows="value"`: `{value}` and `{max}`. */
  readonly value: string;
  /** Without a value. */
  readonly empty: string;
}
const LABELS: MeterLabels = { value: "{value} of {max}", empty: "No value" };

/**
 * A value in a range that does not end by itself, such as how full a disk is. For something that
 * goes on until it is done, use `<cuttle-progress>`.
 *
 * Its `limits` change the color, and say in words what that means. With `segments` the bar has
 * several parts and a legend.
 *
 * Slots: `label`, `value` and `state`, for texts with markup.
 * Parts: `base`, `header`, `label`, `value`, `track`, `fill`, `limit`, `state`, `segment`, `legend`,
 * `legend-item`, `legend-value` and `mark`.
 * It has no events, because a reader can do nothing with it.
 */
export class CuttleMeter extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    shape: { reflect: true, useDefault: true },
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    shows: {},
    unit: {},
    intent: {},
    size: {},
    patterns: { type: Boolean },
    locale: {},
    limits: { attribute: false },
    segments: { attribute: false },
    format: { attribute: false },
    labels: { attribute: false },
  };

  /** What it is about. */
  declare label: string;
  /** Default: `bar`. With `segments` it is always a bar. */
  declare shape: MeterShape;
  /** Or `undefined` or `null` when it is not known. With `segments` it is all of them together. */
  declare value: number | null | undefined;
  /** Default: 0. */
  declare min: number;
  /** Default: 100. */
  declare max: number;
  /** The text: how much of the range it is, in percent, or the value and `max`. Default: `share`. */
  declare shows: "share" | "value";
  /** What the numbers are of, such as ` GB`. It follows the last one. */
  declare unit: string;
  /** Its color, as long as no limit has another one. Default: `primary`. */
  declare intent: Intent;
  /** How thick the bar is, or how wide the arc. Default: `medium`. */
  declare size: ControlSize;
  /** Gives each segment a pattern too. In high contrast mode they always have one. */
  declare patterns: boolean;
  /** The language of the numbers. Default: that of the page. */
  declare locale: string;
  /** From where on something else is true, in any order. */
  declare limits: readonly MeterLimit[];
  /** The parts of the bar. */
  declare segments: readonly ChartSegment[];
  /** How the numbers are written: options of `Intl.NumberFormat`, or a function. */
  declare format: ChartFormat | undefined;
  /** The texts, for another language. */
  declare labels: Partial<MeterLabels>;

  protected override readonly component = "meter";
  protected override readonly componentStyles = { base, forcedColors };
  readonly #slotText = new SlotText(this, ["label", "value", "state"]);

  constructor() {
    super();
    this.label = "";
    this.shape = "bar";
    this.min = 0;
    this.max = 100;
    this.shows = "share";
    this.unit = "";
    this.intent = "primary";
    this.size = "medium";
    this.patterns = false;
    this.locale = "";
    this.limits = [];
    this.segments = [];
    this.labels = {};
  }

  get #known(): number | undefined {
    if (this.segments.length > 0)
      return this.segments.reduce((sum, { value }) => sum + Math.max(0, value), 0);
    const { value } = this;
    return typeof value === "number" && Number.isFinite(value) ? value : undefined;
  }
  /** Which part of the range is before a value, from 0 to 1. */
  #shareOf(value: number): number {
    const range = this.max - this.min;
    return range > 0 ? Math.min(1, Math.max(0, (value - this.min) / range)) : 0;
  }
  #textOf(value: number | undefined, write: (value: number) => string, language: string): string {
    const texts = { ...LABELS, ...this.labels };
    if (value === undefined) return texts.empty;
    if (this.shows === "share")
      return writerOf({ style: "percent" }, language)(this.#shareOf(value));
    const numbers = texts.value.replaceAll(/\{(value|max)\}/g, (_, name) =>
      write(name === "max" ? this.max : value),
    );
    return numbers + this.unit;
  }
  /** Tells a screen reader what shows. The parts have a list, which it can go through. */
  #describe(value: number | undefined, text: string, state: string): void {
    const { internals } = this;
    const isGroup = this.segments.length > 0;
    internals.role = isGroup ? "group" : "meter";
    internals.ariaLabel = this.#slotText.read("label", this.label) || null;
    internals.ariaValueMin = isGroup ? null : String(this.min);
    internals.ariaValueMax = isGroup ? null : String(this.max);
    const now = Math.min(this.max, Math.max(this.min, value ?? this.min));
    internals.ariaValueNow = isGroup ? null : String(now);
    const words = [this.#slotText.read("value", text), this.#slotText.read("state", state)];
    internals.ariaValueText = isGroup ? null : words.filter(Boolean).join(", ");
  }

  protected override render(): unknown {
    const { segments } = this;
    const value = this.#known;
    const hasSegments = segments.length > 0;
    const isArc = this.shape === "arc" && !hasSegments;
    const limits = this.limits.toSorted((one, other) => one.from - other.from);
    const reached = value === undefined ? undefined : limits.findLast(({ from }) => value >= from);
    const state = reached?.label ?? "";
    const language = languageOf(this, this.locale);
    const write = writerOf(this.format, language);
    const text = this.#textOf(value, write, language);
    this.#describe(value, text, state);

    const share = value === undefined ? 0 : this.#shareOf(value);
    const lines = limits.map(({ from }) => this.#shareOf(from)).filter((at) => at > 0 && at < 1);
    const inside = hasSegments
      ? segmentBoxes(segments, this.max - this.min)
      : html`<div part="fill" style="width: ${share * 100}%"></div>
          ${lines.map(
            (at) => html`<i part="limit" style="inset-inline-start: ${at * 100}%"></i>`,
          )}`;
    const changed = this.#slotText.changed;
    const intent = reached?.intent ?? this.intent;
    return html`<div
      part="base"
      data-shape=${isArc ? "arc" : "bar"}
      data-size=${this.size}
      ?data-segments=${hasSegments}
      ?data-patterns=${this.patterns}
      ?data-empty=${value === undefined}
      style="--_meter: var(--cuttle-color-${intent}-text, var(--cuttle-color-on-surface))"
    >
      ${hasSegments ? patternDefs : nothing}
      <div part="header">
        <span part="label"><slot name="label" @slotchange=${changed}>${this.label}</slot></span>
        <span part="value"><slot name="value" @slotchange=${changed}>${text}</slot></span>
      </div>
      ${isArc ? arc(share, lines) : html`<div part="track" aria-hidden="true">${inside}</div>`}
      <div part="state" ?hidden=${state === "" && !this.#slotText.has("state")}>
        <slot name="state" @slotchange=${changed}>${state}</slot>
      </div>
      ${hasSegments ? segmentLegend(segments, (one) => write(one) + this.unit) : nothing}
    </div>`;
  }
}
