/** The sparkline: where a number is going, in the size of a word. */
import { rangeOf, valuesFrom, writerOf } from "../chart/numbers.js";
import type { ChartFormat, ChartValues } from "../chart/numbers.js";
import type { CellInfo } from "../data-grid/widgets.js";
import { CuttleElement } from "../element.js";
import { html, nothing, svg } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import { drawingOf } from "./drawing.js";
import type { SparklineShape } from "./drawing.js";

const base = `
  :host { display: inline-block; width: 96px; height: 24px; vertical-align: middle; }
  [part="base"] { position: relative; height: 100%; }
  svg { display: block; width: 100%; height: 100%; overflow: visible; }
  svg:dir(rtl) { transform: scaleX(-1); }
  [part="line"] { fill: none; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
  [part="dot"] {
    box-sizing: border-box;
    position: absolute;
    width: var(--_dot, 0);
    height: var(--_dot, 0);
    margin: calc(var(--_dot, 0px) / -2);
    border-radius: 50%;
  }
`;
/** In the color of the text around it, because it can be in a chosen row. */
const forcedColors = `
  [part="line"] { stroke: currentColor; }
  [part="area"], [part~="bar"] { fill: currentColor; fill-opacity: 0.4; }
  [part~="bar-last"] { fill-opacity: 1; }
  /* Its background would be that of the page, so it is all border. */
  [part="dot"] { border: calc(var(--_dot) / 2) solid; scale: 0.7; }
`;

/** The texts of a sparkline, for another language. */
export interface SparklineLabels {
  /** For a screen reader, with `{first}`, `{last}`, `{low}` and `{high}`. */
  readonly summary: string;
  /** The same, when there are no values. */
  readonly empty: string;
}
const LABELS: SparklineLabels = {
  summary: "From {first} to {last}. Lowest {low}, highest {high}.",
  empty: "No values",
};

/**
 * A small chart without axes, for in a card, a text or a table. It shows where a number is going,
 * and not what it is, so write that number beside it.
 *
 * Give it a `label`. A screen reader gets that, with the first, the last, the lowest and the highest
 * value. It fills the width and height that it gets. Its color is `--cuttle-color-series-1`.
 *
 * In a data grid it can be the component for a cell with a list of numbers.
 *
 * Parts: `base`, `line`, `area`, `bar`, `bar-last` and `dot`. It has no events, because a reader can
 * do nothing with it.
 */
export class CuttleSparkline extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    shape: { reflect: true, useDefault: true },
    values: {},
    label: {},
    locale: {},
    format: { attribute: false },
    labels: { attribute: false },
    cell: { attribute: false },
  };

  /** Default: `line`. */
  declare shape: SparklineShape;
  /** The numbers, equally far apart. `null` leaves a gap. */
  declare values: ChartValues;
  /** What the numbers are, for a screen reader. */
  declare label: string;
  /** The language of the numbers. Default: that of the page. */
  declare locale: string;
  /** How the numbers are written: options of `Intl.NumberFormat`, or a function. */
  declare format: ChartFormat | undefined;
  /** The texts, for another language. */
  declare labels: Partial<SparklineLabels>;
  /** What a data grid gives it as the component of a cell. The value is a list of numbers. */
  declare cell: CellInfo | undefined;

  protected override readonly component = "sparkline";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.shape = "line";
    this.values = [];
    this.label = "";
    this.locale = "";
    this.labels = {};
    this.internals.role = "img";
  }

  #nameOf(values: readonly number[]): string {
    const texts = { ...LABELS, ...this.labels };
    const write = writerOf(this.format, this.cell?.language ?? languageOf(this, this.locale));
    const [low, high] = rangeOf(values);
    const numbers: Readonly<Record<string, number | undefined>> = {
      first: values[0],
      last: values.at(-1),
      low,
      high,
    };
    const summary =
      values.length === 0
        ? texts.empty
        : texts.summary.replaceAll(/\{(\w+)\}/g, (text, name: string) => {
            const number = numbers[name];
            return number === undefined ? text : write(number);
          });
    return this.label ? `${this.label}. ${summary}` : summary;
  }

  protected override render(): unknown {
    const values = valuesFrom(this.cell ? this.cell.value : this.values);
    this.internals.ariaLabel = this.#nameOf(values.filter((value) => value !== undefined));
    const drawing = drawingOf(values, this.shape);
    if (!drawing) return html`<div part="base"></div>`;
    const { line, area, bars, lastBar, last } = drawing;
    const isBars = this.shape === "bars";
    const inside = isBars
      ? svg`<path part="bar" d=${bars} /><path part="bar bar-last" d=${lastBar} />`
      : svg`${this.shape === "area" ? svg`<path part="area" d=${area} />` : nothing}
          <path part="line" d=${line} />`;
    return html`<div part="base" data-shape=${this.shape}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${inside}</svg>
      ${
        isBars
          ? nothing
          : html`<i part="dot" style="inset-inline-start: ${last[0]}%; top: ${last[1]}%"></i>`
      }
    </div>`;
  }
}
