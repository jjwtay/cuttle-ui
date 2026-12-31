/** The chart: lines, areas, bars and dots, also together, with their legend, values and table. */
import "../../button.js";
import "../../table.js";
import { titleOf } from "../data-grid/titles.js";
import { CuttleElement } from "../element.js";
import { iconSlot } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import { SlotText } from "../slot-text.js";
import { dataTable } from "./data-table.js";
import { contentOf, drawingOf } from "./drawing.js";
import type { ChartDrawing, ChartTarget, ContentSettings } from "./drawing.js";
import { keyOf } from "./key.js";
import type { ChartFormat } from "./numbers.js";
import { placeAfter, placeNear } from "./places.js";
import type { Place } from "./places.js";
import { plotOf } from "./plot.js";
import type { Follow } from "./plot.js";
import { patternDefs } from "./series-look.js";
import { numberIn, seriesFrom, xKeyOf } from "./series.js";
import type { ChartSeries, ChartShape, ShownSeries } from "./series.js";
import { base, forcedColors } from "./styles.js";
import { measurerFor } from "./text-width.js";
import { fill, LABELS, rowText, spoken } from "./words.js";
import type { ChartLabels, RowText } from "./words.js";
import type { ChartXFormat, ChartXType } from "./x-axis.js";

/** What the reader has pressed, in `cuttle-click`. */
export interface ChartClickDetail {
  /** The entire row. */
  readonly row: object;
  /** The key of the series. There is none beside a bar or far from a line. */
  readonly key?: string;
  /** Its value. */
  readonly value?: number;
  /** What the browser says, such as whether Ctrl was held. */
  readonly event: MouseEvent | KeyboardEvent;
}

/** What only moves over the drawing, so that it does not have to be made again. */
const OVER_IT = new Set<PropertyKey>([
  "active",
  "from",
  "time",
  "label",
  "patterns",
  "table",
  "labels",
]);
/** From the values to the edge of their box, in pixels. */
const AWAY = 14;
const TABLE = "M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14";

/**
 * A chart of rows of data. Each row has the same keys: one for what it is about, in `x`, and one for
 * each series.
 *
 * **Needs `d3-shape` and `d3-array`,** which the app installs, and adds to its import map.
 *
 * The reader points at it, or goes through it with the arrow keys, to see the values. The legend
 * hides a series, and a button shows everything as a table.
 *
 * Events: `change` when the reader hides or shows a series, which are in `hiddenSeries`, and
 * `cuttle-click` when the reader presses a row.
 * Slots: `label`, `tools` for buttons and menus beside it, `table-icon` and `empty`.
 * Parts: `base`, `header`, `label`, `table-button`, `table-icon`, `legend`, `legend-item`,
 * `legend-value`, `mark`, `plot`, `axis-label`, `axis-line`, `grid-line`, `line`, `area`, `bar`,
 * `dot`, `line-name`, `target`, `target-label`, `band`, `cross`, `point`, `later`, `now`, `tip`,
 * `tip-title`, `tip-item`, `tip-value`, `table` and `empty`.
 */
export class CuttleChart extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    shape: {},
    x: {},
    xType: { attribute: "x-type" },
    xLabel: { attribute: "x-label" },
    stacked: { type: Boolean },
    horizontal: { type: Boolean },
    smooth: { type: Boolean },
    names: {},
    patterns: { type: Boolean },
    table: { type: Boolean, reflect: true },
    locale: {},
    timeZone: { attribute: "time-zone" },
    rows: { attribute: false },
    series: { attribute: false },
    targets: { attribute: false },
    hiddenSeries: { attribute: false },
    format: { attribute: false },
    xFormat: { attribute: false },
    labels: { attribute: false },
    from: { attribute: false },
    time: { attribute: false },
    active: { state: true },
    size: { state: true },
  };

  /** What it is about, above it. */
  declare label: string;
  /** How the series are drawn that do not say it themselves. Default: `line`. */
  declare shape: ChartShape;
  /** The key of what the rows are about, such as `month`. Default: the first one. */
  declare x: string;
  /** Default: `number` when they are numbers and there are no bars, and else `group`. */
  declare xType: ChartXType | undefined;
  /** The name of it in the table. Default: the key, made readable. */
  declare xLabel: string;
  /** Puts bars on each other, and areas too. */
  declare stacked: boolean;
  /** Lets bars lie down, for long names. Only when all series are bars. */
  declare horizontal: boolean;
  /** Makes lines and areas round. */
  declare smooth: boolean;
  /** Where the names of lines are. Default: `legend`. */
  declare names: "legend" | "lines";
  /** Gives each series a pattern too. In high contrast mode they always have one. */
  declare patterns: boolean;
  /** Whether it shows a table instead. The reader changes it with the button. */
  declare table: boolean;
  /** The language of the numbers and the times. Default: that of the page. */
  declare locale: string;
  /** The time zone of the times, such as `Europe/Oslo`. Default: that of the reader. */
  declare timeZone: string;
  /** The data, as a list of objects. Set another list to change it. */
  declare rows: readonly object[];
  /** The series, in their order. Default: every key with numbers. */
  declare series: readonly ChartSeries[];
  /** Lines across the chart, such as a goal. */
  declare targets: readonly ChartTarget[];
  /** The keys of the series that the reader does not see now. */
  declare hiddenSeries: readonly string[];
  /** How the values are written: options of `Intl.NumberFormat`, or a function. */
  declare format: ChartFormat | undefined;
  /** How `x` is written: options of `Intl.NumberFormat` or `Intl.DateTimeFormat`, or a function. */
  declare xFormat: ChartXFormat | undefined;
  /** The texts, for another language. */
  declare labels: Partial<ChartLabels>;
  /** Only shows what is until this moment clearly, and the rest faintly. For the player. */
  declare time: number | undefined;
  /** Where that starts. Default: at the first row. */
  declare from: number | undefined;
  declare protected active: Place | undefined;
  declare protected size: { readonly width: number; readonly height: number } | undefined;

  protected override readonly component = "chart";
  protected override readonly componentStyles = { base, forcedColors };
  readonly #slotText = new SlotText(this, ["label"]);
  #drawing: ChartDrawing | undefined;
  #observed: Element | undefined;
  /** Whether the reader has chosen a place with the keyboard. */
  #isByKeys = false;
  readonly #resized = new ResizeObserver(() => this.#measure());

  constructor() {
    super();
    this.label = "";
    this.shape = "line";
    this.x = "";
    this.xLabel = "";
    this.stacked = false;
    this.horizontal = false;
    this.smooth = false;
    this.names = "legend";
    this.patterns = false;
    this.table = false;
    this.locale = "";
    this.timeZone = "";
    this.rows = [];
    this.series = [];
    this.targets = [];
    this.hiddenSeries = [];
    this.labels = {};
    this.internals.role = "figure";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.#observed) this.#resized.observe(this.#observed);
    // Texts have another width in a font that comes later.
    document.fonts.addEventListener("loadingdone", this.#redraw);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resized.disconnect();
    document.fonts.removeEventListener("loadingdone", this.#redraw);
  }
  override themeChanged(): void {
    super.themeChanged();
    this.#redraw();
  }
  readonly #redraw = (): void => {
    this.#drawing = undefined;
    this.requestUpdate();
  };

  /** Goes to the plot, where the arrow keys work. */
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>('[part="plot"]')?.focus(options);
  }

  get #label(): ChartLabels {
    return { ...LABELS, ...this.labels };
  }
  get #language(): string {
    return languageOf(this, this.locale);
  }
  get #isFollowing(): boolean {
    return typeof this.time === "number" && Number.isFinite(this.time);
  }
  get #allSeries(): readonly ShownSeries[] {
    return this.#drawing?.allSeries ?? seriesFrom(this);
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    const isFollowingNow =
      changed.has("time") && (changed.get("time") === undefined) === this.#isFollowing;
    if (isFollowingNow || [...changed.keys()].some((name) => !OVER_IT.has(name))) {
      this.#drawing = undefined;
      if (!changed.has("size")) this.active = undefined;
    }
    if (!this.#drawing && this.size && this.rows.length > 0) this.#drawing = this.#draw(this.size);
  }

  get #content(): ContentSettings {
    return {
      rows: this.rows,
      x: this.x,
      xType: this.xType,
      series: this.series,
      shape: this.shape,
      hidden: this.hiddenSeries,
      format: this.format,
      xFormat: this.xFormat,
      language: this.#language,
      timeZone: this.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }

  #draw(size: { readonly width: number; readonly height: number }): ChartDrawing | undefined {
    const [outside, body] = ['[part="base"]', ".body"].map((selector) =>
      this.shadowRoot?.querySelector(selector),
    );
    if (!outside || !body) return undefined;
    const look = getComputedStyle(outside);
    return drawingOf({
      ...this.#content,
      stacked: this.stacked,
      horizontal: this.horizontal,
      smooth: this.smooth,
      // While it follows the player, the legend has the values.
      names: this.#isFollowing ? "legend" : this.names,
      targets: this.targets,
      isRtl: look.direction === "rtl",
      barRadius: Number.parseFloat(look.getPropertyValue("--_bar-radius")) || 0,
      valuesAtEnd: look.getPropertyValue("--_values-at").trim() === "end",
      size,
      measure: measurerFor(body),
      measureName: measurerFor(outside),
    });
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const body = this.shadowRoot?.querySelector(".body") ?? undefined;
    if (body && body !== this.#observed) {
      this.#resized.disconnect();
      this.#resized.observe(body);
      this.#observed = body;
      // Not only when the observer says so, or the first picture is empty.
      this.#measure();
    }
    this.#placeTip();
  }

  #measure(): void {
    if (!this.#observed) return;
    const look = getComputedStyle(this.#observed);
    const [width, height] = [look.width, look.height].map(Number.parseFloat);
    // It has none while the table shows, or in something that is closed.
    if (width && height && (width !== this.size?.width || height !== this.size.height))
      this.size = { width, height };
  }

  /** Puts the values beside what they are about, at the side where there is room. */
  #placeTip(): void {
    const tip = this.shadowRoot?.querySelector<HTMLElement>('[part="tip"]');
    const [drawing, active] = [this.#drawing, this.active];
    if (!tip || !drawing || !active || !this.size) return;
    const { plot, series, places, heightOf, isHorizontal } = drawing;
    const all = series
      .map((_, at) =>
        active.series === undefined || active.series === at ? heightOf(at, active.row) : NaN,
      )
      .filter((at) => !Number.isNaN(at));
    const at = places[active.row] ?? 0;
    const most = isHorizontal ? Math.max(0, ...all) : Math.min(plot.height, ...all);
    const [x, y] = isHorizontal ? [most, at] : [at, most];
    const { offsetWidth: width, offsetHeight: height } = tip;
    const right = plot.left + x + AWAY;
    const left = right + width > this.size.width ? plot.left + x - AWAY - width : right;
    tip.style.left = `${Math.max(0, Math.min(left, this.size.width - width))}px`;
    tip.style.top = `${Math.min(Math.max(0, plot.top + y - height / 2), Math.max(0, plot.height - height))}px`;
  }

  /** Where the mouse or the finger is in the plot. */
  #pointOf({ clientX, clientY, currentTarget }: MouseEvent): readonly [x: number, y: number] {
    const { left, top } = (currentTarget as Element).getBoundingClientRect();
    return [clientX - left, clientY - top];
  }
  #lookAt(place: Place | undefined): void {
    const now = this.active;
    if (place?.row !== now?.row || place?.series !== now?.series) this.active = place;
  }
  readonly #pointed = (event: PointerEvent): void => {
    this.#isByKeys = false;
    if (this.#drawing) this.#lookAt(placeNear(this.#drawing, ...this.#pointOf(event)));
  };
  readonly #left = (event: PointerEvent): void => {
    // A finger that is lifted leaves too, and then the reader wants to read. And the mouse has
    // nothing to say about what the keys have chosen.
    if (event.pointerType !== "touch" && !this.#isByKeys) this.#lookAt(undefined);
  };
  readonly #blurred = (): void => this.#lookAt(undefined);

  readonly #clicked = (event: MouseEvent): void => {
    const drawing = this.#drawing;
    if (!drawing) return;
    const [x, y] = this.#pointOf(event);
    const place = placeNear(drawing, x, y);
    if (!place) return;
    this.#sendClick(place.row, place.series ?? drawing.seriesAt({ row: place.row, x, y }), event);
  };
  #sendClick(at: number, series: number | undefined, event: MouseEvent | KeyboardEvent): void {
    const row = this.#drawing?.rows[at];
    if (!row) return;
    const key = series === undefined ? undefined : this.#drawing?.series[series]?.key;
    const value = key === undefined ? Number.NaN : numberIn(row, key);
    const detail: ChartClickDetail = {
      row,
      ...(key !== undefined && { key }),
      ...(!Number.isNaN(value) && { value }),
      event,
    };
    this.dispatchEvent(new CustomEvent("cuttle-click", { detail }));
  }

  readonly #keyed = (event: KeyboardEvent): void => {
    const drawing = this.#drawing;
    if (!drawing || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === "Escape" && this.active) {
      // Only this goes away, and not the dialog around it.
      event.preventDefault();
      event.stopPropagation();
      this.active = undefined;
      return;
    }
    if (event.key === "Enter" && this.active) {
      this.#sendClick(this.active.row, this.active.series, event);
      return;
    }
    const next = placeAfter(drawing, this.active, event.key);
    if (!next) return;
    event.preventDefault();
    this.#isByKeys = true;
    this.#lookAt(next);
  };

  #toggle(key: string): void {
    const hidden = new Set(this.hiddenSeries);
    if (!hidden.delete(key)) {
      const shown = this.#allSeries.filter((one) => !hidden.has(one.key));
      // The last one stays, because an empty chart says nothing.
      if (shown.length < 2) return;
      hidden.add(key);
    }
    this.hiddenSeries = [...hidden];
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  /** The values at the moment of the player, for the legend. */
  #valueNow(key: string): string {
    const drawing = this.#drawing;
    if (!drawing || !this.#isFollowing) return "";
    const xKey = xKeyOf(this.rows, this.x);
    const row = drawing.rows.findLast((one) => numberIn(one, xKey) <= (this.time ?? 0));
    const value = numberIn(row ?? drawing.rows[0] ?? {}, key);
    return Number.isNaN(value) ? "–" : drawing.write(value);
  }
  #legend(): unknown {
    const all = this.#allSeries;
    const hasNames =
      this.names === "lines" && !this.#isFollowing && all.every(({ shape }) => shape === "line");
    if (all.length < 2 || hasNames || this.table) return nothing;
    return html`<div part="legend" role="group" aria-label=${this.#label.series}>
      ${all.map(
        (one) =>
          html`<button
            type="button"
            part="legend-item"
            aria-pressed=${String(!this.hiddenSeries.includes(one.key))}
            @click=${() => this.#toggle(one.key)}
          >
            ${keyOf(one)}<span>${one.label}</span>
            ${this.#isFollowing ? html`<b part="legend-value">${this.#valueNow(one.key)}</b>` : nothing}
          </button>`,
      )}
    </div>`;
  }

  #tableButton(name: string): unknown {
    return html`<cuttle-button
      part="table-button"
      exportparts="base: table-button-base"
      variant="text"
      size="small"
      icon-only
      aria-label=${name}
      title=${name}
      aria-pressed=${String(this.table)}
      ?active=${this.table}
      @click=${() => (this.table = !this.table)}
      ><span part="table-icon" class="icon">${iconSlot("table-icon", TABLE)}</span></cuttle-button
    >`;
  }

  #tip({ title, values }: RowText): unknown {
    return html`<div part="tip" aria-hidden="true">
      <strong part="tip-title">${title}</strong>
      ${values.map(
        ({ label, text, series }) =>
          html`<div part="tip-item">
            ${series ? keyOf(series) : nothing}<span>${label}</span> <b part="tip-value">${text}</b>
          </div>`,
      )}
    </div>`;
  }

  #plot(drawing: ChartDrawing, name: string): unknown {
    const { plot, rows } = drawing;
    const label = this.#label;
    const text =
      this.active && rowText(drawing, this.active, { isStacked: this.stacked, total: label.total });
    const follow: Follow | undefined = this.#isFollowing
      ? { from: this.from, time: this.time as number }
      : undefined;
    // As a slider it gets the arrow keys from a screen reader, which reads its text each time.
    return html`${plotOf(drawing, { active: this.active, follow })}
      <div
        part="plot"
        style="left: ${plot.left}px; top: ${plot.top}px; width: ${plot.width}px; height: ${plot.height}px"
        role="slider"
        tabindex="0"
        aria-label=${name || nothing}
        aria-roledescription=${label.chart}
        aria-valuemin="1"
        aria-valuemax=${rows.length}
        aria-valuenow=${(this.active?.row ?? 0) + 1}
        aria-valuetext=${text ? spoken(text) : fill(label.hint, { count: rows.length }, this.#language)}
        @pointermove=${this.#pointed}
        @pointerdown=${this.#pointed}
        @pointerleave=${this.#left}
        @blur=${this.#blurred}
        @click=${this.#clicked}
        @keydown=${this.#keyed}
      ></div>
      ${text ? this.#tip(text) : nothing}`;
  }

  protected override render(): unknown {
    const label = this.#label;
    const name = this.#slotText.read("label", this.label);
    const drawing = this.#drawing;
    this.internals.ariaLabel = name || null;
    const isEmpty = this.rows.length === 0;
    return html`<div part="base" ?data-patterns=${this.patterns}>
      ${patternDefs}
      <div part="header">
        <span part="label"
          ><slot name="label" @slotchange=${this.#slotText.changed}>${this.label}</slot></span
        >
        <slot name="tools"></slot>
        ${isEmpty ? nothing : this.#tableButton(label.table)}
      </div>
      ${this.#legend()}
      <div class="body" ?hidden=${this.table && !isEmpty}>
        ${
          isEmpty
            ? html`<div part="empty"><slot name="empty">${label.empty}</slot></div>`
            : drawing && !this.table
              ? this.#plot(drawing, name)
              : nothing
        }
      </div>
      ${
        this.table && !isEmpty
          ? dataTable(contentOf(this.#content), {
              label: name,
              heading: this.xLabel || titleOf(xKeyOf(this.rows, this.x), true),
              more: (count, total) => fill(label.more, { count, total }, this.#language),
            })
          : nothing
      }
    </div>`;
  }
}
