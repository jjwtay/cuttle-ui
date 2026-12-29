/** The data grid: a table for many rows, of which only those in view are drawn. */
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { html, nothing, render } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import { columnsOf } from "./columns.js";
import type { Column } from "./columns.js";
import { focusableIn, focused } from "./focus.js";
import { formatOf, textOf, ZONED } from "./formatters.js";
import type { FormatColumn, Formatters } from "./formatters.js";
import { RowPool } from "./row-pool.js";
import type { UiSchema } from "./settings.js";
import { dataGridBase, dataGridForcedColors } from "./styles.js";
import { timeZoneOf } from "./time-zone.js";
import { valueAt } from "./values.js";
import { offsetFor, rowsInView } from "./window.js";
import type { View } from "./window.js";
import { WidgetHost } from "./widgets.js";
import type { Widgets } from "./widgets.js";

/** The rows that are drawn on both sides of those in view. */
const MORE = 4;
/** More rows at once are a mistake: the grid has no height of its own. */
const MOST = 200;
/** A column without a width is at least this wide. */
const NARROWEST = 120;
/** How often a text such as "5 minutes ago" is written again. */
const REFRESH = 30_000;
const MONTH = 31 * 86_400_000;

/** A column with what is needed to write its texts. */
interface ShownColumn extends Column, FormatColumn {
  /** The tag of the widget in its cells. */
  readonly cellTag: string | undefined;
  readonly headerTag: string | undefined;
  readonly isNumeric: boolean;
}

const isIn = (event: Event, element: Element | null | undefined): boolean =>
  element ? event.composedPath().includes(element) : false;

/**
 * A table for many rows. `rows` has the data, and `uiSchema` says how each key becomes a column.
 * Give it a height with CSS.
 *
 * Slot: `empty`, for when there are no rows.
 * Parts: `base`, `grid`, `header-row`, `header`, `row`, `cell` and `empty`.
 */
export class CuttleDataGrid extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    size: { reflect: true, useDefault: true },
    striped: { type: Boolean, reflect: true },
    locale: {},
    rowKey: { attribute: "row-key" },
    timeZone: { attribute: "time-zone" },
    emptyLabel: { attribute: "empty-label" },
    yesLabel: { attribute: "yes-label" },
    noLabel: { attribute: "no-label" },
    rows: { attribute: false },
    schema: { attribute: false },
    uiSchema: { attribute: false },
    columnOrder: { attribute: false },
    formatters: { attribute: false },
    cellWidgets: { attribute: false },
    headerWidgets: { attribute: false },
  };

  /** Its name for a screen reader. */
  declare label: string;
  /** The height of the rows. Default: `medium`. */
  declare size: ControlSize;
  /** Whether every other row has a background. */
  declare striped: boolean;
  /** The language of numbers and dates. Default: that of the page, or of the browser. */
  declare locale: string;
  /** The key that tells rows apart. Default: `id`. */
  declare rowKey: string;
  /** The time zone of all times, such as `Europe/Oslo`. Default: that of the reader. */
  declare timeZone: string;
  /** The text without rows. Default: `No rows`. */
  declare emptyLabel: string;
  /** The text for `true`. Default: `Yes`. */
  declare yesLabel: string;
  /** The text for `false`. Default: `No`. */
  declare noLabel: string;
  /** The data. The grid never changes it, and shows a change only in another list. */
  declare rows: readonly object[];
  /** A JSON Schema of one row, that says what the data is. */
  declare schema: object | undefined;
  /** The settings of the columns, by the key of the data. */
  declare uiSchema: UiSchema;
  /** The keys of the columns that come first, in this order. */
  declare columnOrder: readonly string[];
  /** Functions that make a text of a value, by the name that `format` has. */
  declare formatters: Formatters;
  /** Tag names of web components for a cell, by the name that `cell` has. */
  declare cellWidgets: Widgets;
  /** Tag names of web components for a header, by the name that `header` has. */
  declare headerWidgets: Widgets;

  protected override readonly component = "data-grid";
  protected override readonly componentStyles = {
    base: dataGridBase,
    forcedColors: dataGridForcedColors,
  };

  #columns: readonly ShownColumn[] = [];
  /** The cell that Tab goes to. Row 0 has the headers. */
  #active = { row: 0, column: 0 };
  /** The element that has the tab stop. */
  #stop: HTMLElement | undefined;
  #hasFocus = false;
  /** Whether a press brought the focus, and not the keyboard. */
  #isPressed = false;
  #rowHeight = 0;
  #timer: ReturnType<typeof setInterval> | undefined;
  /** What the console has said, so that it says it once. */
  readonly #warned = new Set<string>();
  readonly #numbers = new WeakMap<HTMLElement, number>();
  #made = 0;
  readonly #warn = (text: string): void => {
    if (this.#warned.has(text)) return;
    this.#warned.add(text);
    console.warn(`cuttle-data-grid: ${text}`);
  };
  readonly #widgets = new WidgetHost(this, () => this.requestUpdate("cellWidgets"), this.#warn);
  readonly #pool = new RowPool({
    fill: (element, index) => this.#fill(element, index),
    release: (element) => this.#widgets.clear(this.#slotOf(element)),
  });
  readonly #sizes = new ResizeObserver(() => requestAnimationFrame(() => this.#draw()));

  constructor() {
    super();
    this.label = "";
    this.size = "medium";
    this.striped = false;
    this.locale = "";
    this.rowKey = "id";
    this.timeZone = "";
    this.emptyLabel = "No rows";
    this.yesLabel = "Yes";
    this.noLabel = "No";
    this.rows = [];
    this.schema = undefined;
    this.uiSchema = {};
    this.columnOrder = [];
    this.formatters = {};
    this.cellWidgets = {};
    this.headerWidgets = {};
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#watch();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#sizes.disconnect();
    clearInterval(this.#timer);
    this.#timer = undefined;
  }
  /** Focuses the cell that had the focus last, or the first header. */
  override focus(options?: FocusOptions): void {
    (this.#stop ?? this.#grid)?.focus(options);
  }

  get #grid(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="grid"]') ?? null;
  }
  get #body(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>(".body") ?? null;
  }
  get #head(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="header-row"]') ?? null;
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    const { zone, isKnown } = timeZoneOf(this.timeZone);
    if (!isKnown) this.#warn(`There is no time zone "${this.timeZone}", so times are in UTC.`);
    const language = languageOf(this, this.locale);
    const columns = columnsOf({
      rows: this.rows,
      schema: this.schema,
      uiSchema: this.uiSchema,
      columnOrder: this.columnOrder,
      rowKey: this.rowKey,
      warn: this.#warn,
    });
    this.#columns = columns.map((column) => {
      const { cell, header } = column.settings;
      const isZoned =
        this.timeZone !== "" &&
        column.type === "timestamp" &&
        ZONED.includes(formatOf(column)) &&
        !Object.hasOwn(this.formatters, formatOf(column));
      const name = /^[+-]/.test(zone) ? `UTC${zone}` : zone;
      return {
        ...column,
        title: isZoned ? `${column.title} (${name})` : column.title,
        language,
        timeZone: zone,
        yes: this.yesLabel,
        no: this.noLabel,
        cellTag: this.#widgets.tagOf(this.cellWidgets, cell, "cellWidgets"),
        headerTag: this.#widgets.tagOf(this.headerWidgets, header, "headerWidgets"),
        isNumeric: column.type === "number" || column.type === "integer",
      };
    });
    if (changed.has("rows") || changed.has("uiSchema")) this.#checkTimes();
    this.#active = {
      row: Math.min(this.#active.row, this.rows.length),
      column: Math.max(0, Math.min(this.#active.column, this.#columns.length - 1)),
    };
  }
  /** Times that are all in January 1970 are probably in another unit. */
  #checkTimes(): void {
    for (const { key, type, unit } of this.#columns) {
      if (type !== "timestamp" || unit === "seconds") continue;
      const times = this.rows.map((row) => valueAt(row, key)).filter((one) => one);
      if (
        times.length > 0 &&
        times.every((one) => typeof one === "number" && one > 0 && one < MONTH)
      )
        this.#warn(`All times of "${key}" are in January 1970. Is its unit "seconds"?`);
    }
  }

  protected override render(): unknown {
    const label = this.getAttribute("aria-label") ?? (this.label || nothing);
    return html`<div part="base" data-size=${this.size} ?data-striped=${this.striped}>
      <span class="edge" tabindex="-1"></span>
      <div
        part="grid"
        role="grid"
        tabindex=${this.#columns.length > 0 ? -1 : 0}
        aria-label=${label}
        aria-rowcount=${this.rows.length + 1}
        aria-colcount=${this.#columns.length}
        @scroll=${this.#scrolled}
        @pointerdown=${this.#pressed}
        @focusin=${this.#entered}
        @focusout=${this.#left}
        @keydown=${this.#keyPressed}
      >
        <div class="head" role="rowgroup">
          <div part="header-row" role="row" aria-rowindex="1">
            ${this.#columns.map((column, index) => this.#header(column, index))}
          </div>
        </div>
        <div class="body" role="rowgroup"></div>
      </div>
      <div role="status">
        ${
          this.rows.length === 0
            ? html`<div part="empty"><slot name="empty">${this.emptyLabel}</slot></div>`
            : nothing
        }
      </div>
      <span class="edge" tabindex="-1"></span>
      <div class="probe"></div>
    </div>`;
  }
  #header(column: ShownColumn, index: number): unknown {
    const { title, description, headerTag, key, isNumeric } = column;
    const text = html`<span class="text">${title}</span>`;
    return html`<div
      part="header"
      class="cell"
      role="columnheader"
      tabindex="-1"
      aria-colindex=${index + 1}
      aria-description=${description ?? nothing}
      title=${description ?? nothing}
      ?data-numeric=${isNumeric}
    >
      ${headerTag ? html`<slot name=${`header-${key}`}>${text}</slot>` : text}
    </div>`;
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    const widths = this.#columns.map(({ settings }) => settings.width);
    base?.style.setProperty(
      "--_columns",
      widths.map((width) => (width ? `${width}px` : `minmax(${NARROWEST}px, 1fr)`)).join(" "),
    );
    const width = widths.reduce<number>((sum, one) => sum + (one ?? NARROWEST), 0);
    base?.style.setProperty("--_width", `${width}px`);

    const headers = new Set<string>();
    for (const { headerTag, key, title, description, settings } of this.#columns) {
      if (!headerTag) continue;
      const slot = `header-${key}`;
      headers.add(slot);
      this.#widgets.show(slot, headerTag, { header: { title, description, key, settings } });
    }
    this.#widgets.clear("header-", headers);
    this.#watch();
    this.#draw(true);
    // The row with the focus may have gone, or the first columns have come.
    const isLost = !this.#grid?.matches(":focus-within") || this.#grid.matches(":focus");
    if (this.#hasFocus && isLost) this.focus();
  }
  /** Follows the sizes, and the time when a column needs that. */
  #watch(): void {
    const probe = this.shadowRoot?.querySelector(".probe");
    if (probe) this.#sizes.observe(probe);
    if (this.#grid) this.#sizes.observe(this.#grid);
    const needsTime = this.#columns.some((column) => formatOf(column) === "relative");
    if (needsTime) this.#timer ??= setInterval(() => this.#draw(true), REFRESH);
    else {
      clearInterval(this.#timer);
      this.#timer = undefined;
    }
  }

  /** What the reader sees of the rows now. */
  #view(): View {
    const grid = this.#grid;
    return {
      top: grid?.scrollTop ?? 0,
      height: (grid?.clientHeight ?? 0) - (this.#head?.offsetHeight ?? 0),
      rowHeight: this.#rowHeight,
      count: this.rows.length,
    };
  }
  /** Draws the rows in view, and the one with the tab stop. All again when something changed. */
  #draw(isNew = false): void {
    const body = this.#body;
    if (!body || !this.isConnected) return;
    const height = this.shadowRoot?.querySelector(".probe")?.getBoundingClientRect().height ?? 0;
    const refill = isNew || height !== this.#rowHeight;
    this.#rowHeight = height;
    body.style.height = `${this.rows.length * height}px`;
    const { first, last } = rowsInView(this.#view(), MORE);
    const end = Math.min(last, first + MOST - 1);
    if (end < last) this.#warn("It draws too many rows at once. Give it a height.");
    const indexes = Array.from({ length: Math.max(0, end - first + 1) }, (_, at) => first + at);
    const active = this.#active.row - 1;
    if (height > 0 && active >= 0 && active < first) indexes.unshift(active);
    if (height > 0 && active > end) indexes.push(active);
    const kept = this.#hasFocus ? this.#pool.get(active) : undefined;
    this.#pool.show(body, indexes, { kept, refill });
    this.#markStop();
  }
  readonly #scrolled = (): void => this.#draw();

  /** The start of the names of the slots in a row. */
  #slotOf(element: HTMLElement): string {
    let number = this.#numbers.get(element);
    if (number === undefined) {
      this.#made += 1;
      number = this.#made;
      this.#numbers.set(element, number);
    }
    return `cell-${number}-`;
  }
  #fill(element: HTMLElement, index: number): void {
    const row = this.rows[index];
    if (!row) return;
    element.part.value = "row";
    element.role = "row";
    element.ariaRowIndex = String(index + 2);
    element.toggleAttribute("data-odd", index % 2 === 0);
    element.style.top = `${index * this.#rowHeight}px`;
    const start = this.#slotOf(element);
    const slots = new Set<string>();
    const now = Date.now();
    const cells = this.#columns.map((column, at) => {
      const { key, derived, cellTag, isNumeric, settings, language, timeZone } = column;
      const value = derived ? undefined : valueAt(row, key);
      const { formatters } = this;
      const text = textOf({ value, row, column, formatters, now, warn: this.#warn });
      const shown = html`<span class="text">${text}</span>`;
      const slot = `${start}${key}`;
      if (cellTag) {
        slots.add(slot);
        const cell = { value, text, row, key, language, timeZone };
        this.#widgets.show(slot, cellTag, { cell });
      }
      return html`<div
        part="cell"
        class="cell"
        role=${settings.rowHeader ? "rowheader" : "gridcell"}
        tabindex="-1"
        aria-colindex=${at + 1}
        ?data-numeric=${isNumeric}
      >
        ${cellTag ? html`<slot name=${slot}>${shown}</slot>` : shown}
      </div>`;
    });
    render(cells, element);
    this.#widgets.clear(start, slots);
  }

  #cellAt({ row, column }: { row: number; column: number }): HTMLElement | undefined {
    const parent = row === 0 ? this.#head : this.#pool.get(row - 1);
    const cell = parent?.children[column];
    return cell instanceof HTMLElement ? cell : undefined;
  }
  #markStop(): void {
    const next = this.#cellAt(this.#active);
    if (this.#stop !== next) this.#stop?.setAttribute("tabindex", "-1");
    this.#stop = next;
    next?.setAttribute("tabindex", "0");
  }
  /** The place of the cell that an event is in. */
  #placeOf(event: Event): { row: number; column: number } | undefined {
    const cell = event
      .composedPath()
      .find((one) => one instanceof HTMLElement && one.matches(".cell"));
    if (!(cell instanceof HTMLElement) || !this.shadowRoot?.contains(cell)) return undefined;
    return {
      row: Number(cell.parentElement?.ariaRowIndex) - 1,
      column: Number(cell.getAttribute("aria-colindex")) - 1,
    };
  }
  /** Goes to a cell, or to the closest one that is there. */
  #go(row: number, column: number): void {
    this.#active = {
      row: Math.max(0, Math.min(row, this.rows.length)),
      column: Math.max(0, Math.min(column, this.#columns.length - 1)),
    };
    this.#reveal();
    this.#stop?.focus({ preventScroll: true });
  }
  /** Scrolls to the cell with the tab stop. The headers do not cover it. */
  #reveal(): void {
    const grid = this.#grid;
    if (!grid) return;
    const { row } = this.#active;
    if (row > 0) {
      const view = this.#view();
      const top = offsetFor(row - 1, view);
      if (Math.abs(top - view.top) >= 1) grid.scrollTop = top;
    }
    this.#draw();
    const cell = this.#stop?.getBoundingClientRect();
    if (!cell) return;
    const start = grid.getBoundingClientRect().left + grid.clientLeft;
    const end = start + grid.clientWidth;
    // The start of a cell that is too wide matters most.
    const isRtl = this.matches(":dir(rtl)");
    if (isRtl ? cell.right > end : cell.left >= start && cell.right > end)
      grid.scrollLeft +=
        isRtl || cell.width < grid.clientWidth ? cell.right - end : cell.left - start;
    else if (cell.left < start) grid.scrollLeft += cell.left - start;
  }

  readonly #pressed = (): void => {
    this.#isPressed = true;
  };
  readonly #entered = (event: FocusEvent): void => {
    const wasInside = this.#hasFocus;
    this.#hasFocus = true;
    const place = this.#placeOf(event);
    // Tab from outside can end in a widget, which is not the stop.
    const isStray = !wasInside && !this.#isPressed && !isIn(event, this.#stop);
    if (!place || isStray) {
      this.#stop?.focus();
      return;
    }
    this.#active = place;
    if (this.#isPressed) this.#markStop();
    else this.#reveal();
  };
  readonly #left = ({ relatedTarget }: FocusEvent): void => {
    const isInside =
      relatedTarget instanceof Node &&
      (this.contains(relatedTarget) || this.#grid?.contains(relatedTarget));
    if (isInside) return;
    // A row that is removed also loses the focus. Then the focus stays in the grid.
    queueMicrotask(() => {
      if (this.#grid?.matches(":focus-within")) return;
      this.#hasFocus = false;
      this.#isPressed = false;
    });
  };

  readonly #keyPressed = (event: KeyboardEvent): void => {
    this.#isPressed = false;
    const place = this.#placeOf(event);
    if (!place || event.defaultPrevented) return;
    const widget = this.#widgetIn(place);
    const isInWidget = widget ? isIn(event, widget) : false;
    if (event.key === "Tab") this.#tab(event, isInWidget ? widget : undefined);
    else if (isInWidget) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      this.#go(place.row, place.column);
    } else if (event.key === "Enter" || event.key === "F2") {
      const [first] = widget ? focusableIn(widget) : [];
      if (!first) return;
      event.preventDefault();
      first.focus();
    } else if (this.#moved(event, place)) event.preventDefault();
  };
  /** The widget in a cell. */
  #widgetIn(place: { row: number; column: number }): Element | undefined {
    return this.#cellAt(place)?.querySelector("slot")?.assignedElements()[0];
  }
  /** Goes through a widget, and otherwise out of the grid: the browser goes on from its edge. */
  #tab(event: KeyboardEvent, widget: Element | undefined): void {
    const inside = widget ? focusableIn(widget) : [];
    const at = inside.findIndex((one) => one === focused());
    const next = at === -1 ? undefined : inside[at + (event.shiftKey ? -1 : 1)];
    if (next) {
      event.preventDefault();
      next.focus();
      return;
    }
    const edges = this.shadowRoot?.querySelectorAll<HTMLElement>(".edge") ?? [];
    const edge = edges[event.shiftKey ? 0 : 1];
    if (!edge) return;
    // Safari only goes on from what is a stop itself, so it is one until the focus has left.
    edge.tabIndex = 0;
    edge.addEventListener("blur", () => (edge.tabIndex = -1), { once: true });
    edge.focus({ preventScroll: true });
  }
  /** Goes to another cell. Whether the key does that. */
  #moved(event: KeyboardEvent, { row, column }: { row: number; column: number }): boolean {
    const { key, ctrlKey, altKey, metaKey, shiftKey } = event;
    if (altKey || metaKey || shiftKey) return false;
    const last = this.#columns.length - 1;
    if (ctrlKey) {
      if (key === "Home") this.#go(0, 0);
      else if (key === "End") this.#go(this.rows.length, last);
      else return false;
      return true;
    }
    const forward = this.matches(":dir(rtl)") ? -1 : 1;
    const { height, rowHeight } = this.#view();
    const page = Math.max(1, Math.floor(height / (rowHeight || 1)) - 1);
    const steps: Readonly<Record<string, readonly [number, number]>> = {
      ArrowDown: [row + 1, column],
      ArrowUp: [row - 1, column],
      ArrowRight: [row, column + forward],
      ArrowLeft: [row, column - forward],
      Home: [row, 0],
      End: [row, last],
      PageDown: [row + page, column],
      PageUp: [Math.max(Math.min(row, 1), row - page), column],
    };
    const step = Object.hasOwn(steps, key) ? steps[key] : undefined;
    if (step) this.#go(...step);
    return step !== undefined;
  }
}
