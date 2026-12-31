/** The donut: the parts of a whole, with a legend that has their values and shares. */
import type { ChartFormat } from "../chart/numbers.js";
import { writerOf } from "../chart/numbers.js";
import { segmentBox } from "../chart/segments.js";
import type { ChartSegment } from "../chart/segments.js";
import { lookOf, patternDefs, patternOf } from "../chart/series-look.js";
import { fill } from "../chart/words.js";
import { DONUT_RADIUS, slicePaths } from "../d3-shape.js";
import { CuttleElement } from "../element.js";
import { html, nothing, svg } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import { SlotText } from "../slot-text.js";
import { partsOf } from "./parts.js";
import type { DonutPart } from "./parts.js";
import { base, forcedColors } from "./styles.js";

/** With a hole, or without one. */
export type DonutShape = "donut" | "pie";

/** The texts of a donut, for another language. */
export interface DonutLabels {
  /** What it is, for a screen reader. */
  readonly chart: string;
  /** What a screen reader says before the reader goes through it, with `{count}`. */
  readonly hint: string;
  /** Under the sum in the middle. */
  readonly total: string;
  /** The name of small parts together. */
  readonly other: string;
  /** Without parts. */
  readonly empty: string;
}

/** What the reader has pressed, in `cuttle-click`. */
export interface DonutClickDetail {
  /** The part. There are several when small ones are together. */
  readonly segments: readonly ChartSegment[];
  /** What the browser says, such as whether Ctrl was held. */
  readonly event: MouseEvent | KeyboardEvent;
}

const LABELS: DonutLabels = {
  chart: "chart",
  hint: "{count} parts. Use the arrow keys to go through them",
  total: "Total",
  other: "Other",
  empty: "No data",
};
/** How large the hole is. */
const HOLE = 66;
/** Around the drawing, for a slice that stands out. */
const EDGE = DONUT_RADIUS + 8;

/** The part that something in the drawing or in the legend belongs to. */
const partAt = ({ target }: Event): number | undefined => {
  const at =
    target instanceof Element ? target.closest("[data-at]")?.getAttribute("data-at") : null;
  return at ? Number(at) : undefined;
};

/**
 * The parts of a whole, as a donut or as a pie. The legend says how much each one is.
 *
 * **Needs `d3-shape`,** which the app installs, and adds to its import map.
 *
 * Events: `cuttle-click` when the reader presses a part.
 * Slots: `label`, `value` and `note` for the texts in the middle, and `empty`.
 * Parts: `base`, `label`, `plot`, `slice`, `slice-active`, `middle`, `middle-value`,
 * `middle-label`, `legend`, `legend-item`, `legend-item-active`, `legend-value`, `legend-share`,
 * `mark` and `empty`.
 */
export class CuttleDonut extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    shape: {},
    otherBelow: { type: Number, attribute: "other-below" },
    patterns: { type: Boolean },
    locale: {},
    segments: { attribute: false },
    format: { attribute: false },
    labels: { attribute: false },
    active: { state: true },
  };

  /** What it is about, above it. */
  declare label: string;
  /** Default: `donut`. */
  declare shape: DonutShape;
  /** Parts smaller than this many percent go together as one. Default: 0, so all of them show. */
  declare otherBelow: number;
  /** Gives each part a pattern too. In high contrast mode they always have one. */
  declare patterns: boolean;
  /** The language of the numbers. Default: that of the page. */
  declare locale: string;
  /** The parts, in their order. Set another list to change them. */
  declare segments: readonly ChartSegment[];
  /** How the values are written: options of `Intl.NumberFormat`, or a function. */
  declare format: ChartFormat | undefined;
  /** The texts, for another language. */
  declare labels: Partial<DonutLabels>;
  /** The part that the reader looks at. */
  declare protected active: number | undefined;

  protected override readonly component = "donut";
  protected override readonly componentStyles = { base, forcedColors };
  readonly #slotText = new SlotText(this, ["label"]);
  /** What the last drawing has shown. */
  #parts: readonly DonutPart[] = [];
  #corner = 0;
  /** Whether the reader has chosen a part with the keyboard. */
  #isByKeys = false;

  constructor() {
    super();
    this.label = "";
    this.shape = "donut";
    this.otherBelow = 0;
    this.patterns = false;
    this.locale = "";
    this.segments = [];
    this.labels = {};
    this.internals.role = "figure";
  }

  /** Goes to the drawing, where the arrow keys work. */
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>('[part="plot"]')?.focus(options);
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (changed.has("segments") || changed.has("otherBelow")) this.active = undefined;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#readCorner();
  }
  override themeChanged(): void {
    super.themeChanged();
    this.requestUpdate();
  }
  /** The theme says how round the slices are, and a path needs that as a number. */
  #readCorner(): void {
    const outside = this.shadowRoot?.querySelector('[part="base"]');
    if (!outside) return;
    const corner = Number.parseFloat(getComputedStyle(outside).getPropertyValue("--_corner")) || 0;
    if (corner === this.#corner) return;
    this.#corner = corner;
    this.requestUpdate();
  }

  readonly #pointed = (event: PointerEvent): void => {
    this.#isByKeys = false;
    this.active = partAt(event);
  };
  readonly #left = (event: PointerEvent): void => {
    // A finger that is lifted leaves too, and then the reader wants to read. And the mouse has
    // nothing to say about what the keys have chosen.
    if (event.pointerType !== "touch" && !this.#isByKeys) this.active = undefined;
  };
  readonly #blurred = (): void => {
    this.active = undefined;
  };
  readonly #clicked = (event: MouseEvent): void => this.#sendClick(partAt(event), event);

  #sendClick(at: number | undefined, event: MouseEvent | KeyboardEvent): void {
    const part = at === undefined ? undefined : this.#parts[at];
    if (!part) return;
    const detail: DonutClickDetail = { segments: part.segments, event };
    this.dispatchEvent(new CustomEvent("cuttle-click", { detail }));
  }

  readonly #keyed = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const { active } = this;
    if (event.key === "Enter") {
      this.#sendClick(active, event);
      return;
    }
    if (event.key === "Escape") {
      if (active === undefined) return;
      // Only this goes away, and not the dialog around it.
      event.preventDefault();
      event.stopPropagation();
      this.active = undefined;
      return;
    }
    const last = this.#parts.length - 1;
    const steps: Readonly<Record<string, number>> = {
      ArrowRight: (active ?? -1) + 1,
      ArrowDown: (active ?? -1) + 1,
      ArrowLeft: (active ?? 0) - 1,
      ArrowUp: (active ?? 0) - 1,
      Home: 0,
      End: last,
    };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.#isByKeys = true;
    // It is a circle, so it goes on at the other end.
    this.active = next > last ? 0 : next < 0 ? last : next;
  };

  #slices(parts: readonly DonutPart[]): unknown {
    const isPie = this.shape === "pie";
    const paths = slicePaths(
      parts.map(({ value }) => value),
      { inner: isPie ? 0 : HOLE, corner: isPie ? 0 : this.#corner },
    );
    const { active } = this;
    return svg`<svg class="picture" viewBox="${-EDGE} ${-EDGE} ${2 * EDGE} ${2 * EDGE}" aria-hidden="true">
      ${parts.map((part, at) => {
        const isActive = at === active;
        const state = isActive ? "on" : active === undefined ? "" : "off";
        return svg`<g class="slice ${state}" data-at=${at}>
          <path part=${isActive ? "slice slice-active" : "slice"} style=${lookOf(part)} d=${paths[at]} />
          <path class="over" d=${paths[at]} fill=${patternOf(part.at)} />
        </g>`;
      })}
    </svg>`;
  }

  #middle(total: string, write: (value: number) => string): unknown {
    if (this.shape === "pie") return nothing;
    const part = this.active === undefined ? undefined : this.#parts[this.active];
    const value = part ? write(part.value) : total;
    return html`<div part="middle" style="--_letters: ${value.length}" aria-hidden="true">
      <span part="middle-value">${part ? value : html`<slot name="value">${total}</slot>`}</span>
      <span part="middle-label"
        >${part ? part.label : html`<slot name="note">${this.#label.total}</slot>`}</span
      >
    </div>`;
  }

  #legend(parts: readonly DonutPart[], write: (value: number) => string): unknown {
    return html`<ul part="legend">
      ${parts.map(
        (part, at) =>
          html`<li
            part=${at === this.active ? "legend-item legend-item-active" : "legend-item"}
            data-at=${at}
          >
            ${segmentBox("mark", part, part.at)}
            <span
              >${part.label}${
                part.names ? html` <span class="names">(${part.names})</span>` : nothing
              }</span
            >
            <b part="legend-value">${write(part.value)}</b>
            <span part="legend-share">${part.share}</span>
          </li>`,
      )}
    </ul>`;
  }

  get #label(): DonutLabels {
    return { ...LABELS, ...this.labels };
  }

  protected override render(): unknown {
    const language = languageOf(this, this.locale);
    const label = this.#label;
    const name = this.#slotText.read("label", this.label);
    const write = writerOf(this.format, language);
    const { otherBelow, active } = this;
    const { parts, total } = partsOf(this.segments, { otherBelow, other: label.other, language });
    this.#parts = parts;
    this.internals.ariaLabel = name || null;
    const part = active === undefined ? undefined : parts[active];
    const text = part
      ? `${part.label}: ${write(part.value)}, ${part.share}`
      : fill(label.hint, { count: parts.length }, language);
    return html`<div
      part="base"
      ?data-patterns=${this.patterns}
      @pointermove=${this.#pointed}
      @pointerdown=${this.#pointed}
      @pointerleave=${this.#left}
      @click=${this.#clicked}
    >
      ${patternDefs}
      <span part="label" class=${name ? "" : "none"}
        ><slot name="label" @slotchange=${this.#slotText.changed}>${this.label}</slot></span
      >
      ${
        parts.length === 0
          ? html`<div part="empty"><slot name="empty">${label.empty}</slot></div>`
          : html`<div class="row">
              <div
                part="plot"
                role="slider"
                tabindex="0"
                aria-label=${name || nothing}
                aria-roledescription=${label.chart}
                aria-valuemin="1"
                aria-valuemax=${parts.length}
                aria-valuenow=${(active ?? 0) + 1}
                aria-valuetext=${text}
                @blur=${this.#blurred}
                @keydown=${this.#keyed}
              >
                ${this.#slices(parts)}${this.#middle(write(total), write)}
              </div>
              ${this.#legend(parts, write)}
            </div>`
      }
    </div>`;
  }
}
