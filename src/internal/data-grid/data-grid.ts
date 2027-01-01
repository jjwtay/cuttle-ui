/** The data grid: a table for many rows, of which only those in view are drawn. */
import "../../skeleton.js";
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { html, nothing, render } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import type { Collation } from "../mingo.js";
import { BLOCK, isWhole, present, sized, withRows } from "./blocks.js";
import type { SparseRows } from "./blocks.js";
import type { TableBorders } from "../table/borders.js";
import { chosenIn, isRowKey, withAll, withRange } from "./choice.js";
import type { RowKey } from "./choice.js";
import { isChoose, withChoose } from "./choose-column.js";
import { filterInfoOf } from "./filter-info.js";
import type { FilterInfo } from "./filter-info.js";
import { FilterPopup } from "./filter-popup.js";
import type { FilterLabels } from "./filter-menu.js";
import type { FilterTypes } from "./filter-types.js";
import { filteredRows, withFilters } from "./filtering.js";
import type { CreateFilter, FilterChanges, Filters } from "./filtering.js";
import { gridHeaderIn, isForFilter } from "./grid-header.js";
import { focusableIn, focused, isFocusable } from "../focus.js";
import { formatOf, textOf } from "./formatters.js";
import type { Formatters } from "./formatters.js";
import { placeAfter } from "./keys.js";
import type { Place } from "./keys.js";
import type { GridExportDetail } from "./export.js";
import type { GridLabels } from "./labels.js";
import { pageAt } from "../page-at.js";
import type { Page } from "../page-at.js";
import { pageSizeOf } from "./pages.js";
import type { GridPaging } from "./pages-bar.js";
import type { GridTools } from "./tools.js";
import { ColumnDrag } from "./column-drag.js";
import { moved, orderOf, PLACE } from "./order.js";
import type { Step } from "./order.js";
import { inPlace, pinsOf, pinStyle, placePins } from "./pins.js";
import type { Covered, Pin } from "./pins.js";
import { Resizer, usableWidth } from "./resizer.js";
import { RowLoader } from "./row-loader.js";
import { RowPool } from "./row-pool.js";
import { CHOOSE_KEY } from "./settings.js";
import type { UiSchema } from "./settings.js";
import { partOf, shownColumnsOf, widthsOf } from "./shown-columns.js";
import type { ShownColumn } from "./shown-columns.js";
import { nextSort, sortedRows, withDirection } from "./sorting.js";
import type { Sort, SortTypes } from "./sorting.js";
import { withoutOrder, withSort, withWidth } from "./state.js";
import type {
  GridClickDetail,
  GridFilterDetail,
  GridLoadDetail,
  GridPageDetail,
  GridResizeDetail,
  GridSortDetail,
  GridReorderDetail,
  GridState,
  GridStateDetail,
} from "./state.js";
import { dataGridBase, dataGridForcedColors } from "./styles.js";
import { checkboxCell, headerCell } from "./templates.js";
import { valueAt } from "./values.js";
import { offsetFor, rowsInView } from "./window.js";
import type { View } from "./window.js";
import { WidgetHost } from "./widgets.js";
import type { ChoiceInfo, HeaderInfo, Widgets } from "./widgets.js";

/** The rows that are drawn on both sides of those in view. */
const MORE = 4;
/** More rows at once are a mistake: the grid has no height of its own. */
const MOST = 200;
/** How often a text such as "5 minutes ago" is written again. */
const REFRESH = 30_000;
/** How long the reader has to stop scrolling before the grid asks for rows. */
const PAUSE = 100;
/** Firefox does not make anything much higher, in pixels. */
const HIGHEST = 16_000_000;
/** How far a pointer moves before it selects text, in pixels. */
const DRAG = 4;

/** How many rows a reader can choose. */
export type GridChoose = "none" | "one" | "several";

/** Puts the rows in order. Written as a method, so that an app can give the rows their type. */
export type SortRows = {
  sort(
    rows: readonly object[],
    sort: Sort,
    /** What the grid does by itself. */
    usual: (rows: readonly object[], sort: Sort) => readonly object[],
  ): readonly object[];
}["sort"];

/** What the columns depend on. Reading them from many rows takes time. */
const FOR_COLUMNS = [
  "choose",
  "rows",
  "schema",
  "uiSchema",
  "columnOrder",
  "rowKey",
  "timeZone",
  "locale",
  "yesLabel",
  "noLabel",
  "formatters",
  "cellWidgets",
  "headerWidgets",
  "defaultCell",
  "defaultHeader",
  "filterTypes",
  "filterMenus",
  "server",
];
/** How far an arrow key changes a width. */
const STEP = 10;
const FOR_ORDER = ["sortTypes", "sortRows", "collation", "total"];

/** Whether a column has a filter: with conditions, or with a menu of the app. */
const canFilter = ({ filterType, menuTag }: ShownColumn): boolean => Boolean(filterType ?? menuTag);

/** What our toolbar can have in it. */
const TOOLS = ["columns", "export", "count", "filters"];
/** What a page puts in the grid, but not in its cells. */
const OUTSIDE = '[slot="filter-menu"], [slot^="tool-"], [slot^="toolbar-"]';

const isIn = (event: Event, element: Element | null | undefined): boolean =>
  element ? event.composedPath().includes(element) : false;

/** Whether it is on the edge that changes a width. */
const isOnEdge = (event: Event): boolean =>
  event.composedPath().some((one) => one instanceof Element && one.matches('[part="resizer"]'));

/**
 * A table for many rows. `rows` has the data, and `uiSchema` says how each key becomes a column.
 * Give it a height with CSS.
 *
 * Slots: `empty`, for when there are no rows, `loading` for when they are on their way, `error`,
 * `retry`, `toolbar-start` and `toolbar-end`.
 * Parts: `base`, `grid`, `header-row`, `header`, `popup`, `toolbar`, `pages`, `resizer`, `row`, `cell`,
 * `checkbox`, `mark`, `skeleton`, `error`, `error-text`, `retry` and `empty`.
 * Events: `cuttle-click` when the reader presses a cell or a header, which can be stopped, and
 * `cuttle-dblclick` for a double click. `input` and `change` when the reader chooses other rows, `cuttle-sort` when the reader
 * sorts, `cuttle-filter` when the reader filters and `cuttle-resize` when the reader changes a width, which can all be stopped. `cuttle-export` comes before the grid makes a file, and can be stopped too. `cuttle-load` when `server` is set and rows are needed. `cuttle-page` when the reader goes to another page, `cuttle-reorder` when the reader has put the columns in another order, and `cuttle-state` when the reader has changed something in `state`.
 */
export class CuttleDataGrid extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    size: { reflect: true, useDefault: true },
    borders: { reflect: true, useDefault: true },
    striped: { type: Boolean, reflect: true },
    choose: { reflect: true, useDefault: true },
    locale: {},
    rowKey: { attribute: "row-key" },
    timeZone: { attribute: "time-zone" },
    emptyLabel: { attribute: "empty-label" },
    yesLabel: { attribute: "yes-label" },
    noLabel: { attribute: "no-label" },
    chooseLabel: { attribute: "choose-label" },
    chooseAllLabel: { attribute: "choose-all-label" },
    ascendingLabel: { attribute: "ascending-label" },
    descendingLabel: { attribute: "descending-label" },
    unsortedLabel: { attribute: "unsorted-label" },
    rows: { attribute: false },
    schema: { attribute: false },
    uiSchema: { attribute: false },
    columnOrder: { attribute: false },
    formatters: { attribute: false },
    cellWidgets: { attribute: false },
    headerWidgets: { attribute: false },
    defaultCell: { attribute: "default-cell" },
    defaultHeader: { attribute: "default-header" },
    server: { type: Boolean, reflect: true },
    total: { type: Number },
    loading: { type: Boolean, reflect: true },
    error: {},
    loadingLabel: { attribute: "loading-label" },
    retryLabel: { attribute: "retry-label" },
    rowsLabel: { attribute: "rows-label" },
    choosePageLabel: { attribute: "choose-page-label" },
    noMatchesLabel: { attribute: "no-matches-label" },
    countLabel: { attribute: "count-label" },
    filterLabel: { attribute: "filter-label" },
    filteredLabel: { attribute: "filtered-label" },
    filterChips: { attribute: "filter-chips" },
    labels: { attribute: false },
    toolbar: { attribute: false },
    toolbarWidgets: { attribute: false },
    pageSizes: { attribute: false },
    page: { type: Number },
    filterTypes: { attribute: false },
    filterMenus: { attribute: false },
    createFilter: { attribute: false },
    sortTypes: { attribute: false },
    sortRows: { attribute: false },
    collation: { attribute: false },
    state: { attribute: false },
    values: { attribute: false },
  };

  /** Its name for a screen reader. */
  declare label: string;
  /** The height of the rows. Default: `medium`. */
  declare size: ControlSize;
  /** Whether every other row has a background. */
  declare striped: boolean;
  /** Which lines it has. Default: `all`, so that each cell looks like one. */
  declare borders: TableBorders;
  /** How many rows the reader can choose. Several have checkboxes. Default: `none`. */
  declare choose: GridChoose;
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
  /** What the checkbox of a row does, before the name of the row. Default: `Choose`. */
  declare chooseLabel: string;
  /** What the checkbox in the header does. Default: `Choose all rows`. */
  declare chooseAllLabel: string;
  /** What a screen reader hears after sorting. Default: `ascending`. */
  declare ascendingLabel: string;
  /** Default: `descending`. */
  declare descendingLabel: string;
  /** Default: `not sorted`. */
  declare unsortedLabel: string;
  /** Whether the page sorts and filters, and the rows come in parts. The grid asks with `cuttle-load`. */
  declare server: boolean;
  /** With `server`: how many rows match the filters. */
  declare total: number | undefined;
  /** Whether rows are on their way. With `server` the grid sets it. */
  declare loading: boolean;
  /** What went wrong while getting rows. With `server` there is a button to try again. */
  declare error: string;
  /** What a reader hears of a row that is still to come. Default: `Loading rows`. */
  declare loadingLabel: string;
  /** The button after an error. Default: `Try again`. */
  declare retryLabel: string;
  /** With `server`: how many rows there are. Default: `{all} rows`. */
  declare rowsLabel: string;
  /** With `server` and pages: what the checkbox in the header does. Default: `Choose the rows of this page`. */
  declare choosePageLabel: string;
  /** The text when no row matches the filters. Default: `No rows match the filters`. */
  declare noMatchesLabel: string;
  /** What a screen reader hears after filtering. Default: `{shown} of {all} rows`. */
  declare countLabel: string;
  /** What the button of a filter does, before the title of the column. Default: `Filter`. */
  declare filterLabel: string;
  /** What a screen reader hears about a header with a filter. Default: `filtered`. */
  declare filteredLabel: string;
  /** Whether the chips of the filters show by themselves when a hidden column has one. Default: `auto`. */
  declare filterChips: "auto" | "never";
  /** The texts of the menus, the toolbar, the export and the pages. What is left out is in English. */
  declare labels: Partial<GridLabels>;
  /** What is in the toolbar: `columns`, `export`, `count`, `filters`, and names in `toolbarWidgets`. */
  declare toolbar: readonly string[];
  /** Tag names of web components for the toolbar. They get the grid in their property `grid`. */
  declare toolbarWidgets: Widgets;
  /** How many rows a page can have. The first one is the default. Without any, all rows scroll. */
  declare pageSizes: readonly number[];
  /** The page that shows, from 1. */
  declare page: number;
  /** The conditions of a type of data, or of the name that `filter` has. */
  declare filterTypes: FilterTypes;
  /** Tag names of web components for the menu of a filter, by a type, or by the name that `filterMenu` has. */
  declare filterMenus: Widgets;
  /** Decides which rows match, instead of what the grid does. */
  declare createFilter: CreateFilter | undefined;
  /** The data. The grid never changes it, and shows a change only in another list. With `server`, each row is at its place, and what is still to come is missing. */
  declare rows: readonly object[];
  /** A JSON Schema of one row, that says what the data is. */
  declare schema: object | undefined;
  /** The settings of the columns, by the key of the data. */
  declare uiSchema: UiSchema;
  /** What the app has set for `columnOrder`. */
  #columnOrder: readonly string[] = [];
  /** The state that shows, or that the reader has just made. Another one was set by the app a moment ago. */
  #used: GridState | undefined;
  /** Functions that make a text of a value, by the name that `format` has. */
  declare formatters: Formatters;
  /** Tag names of web components for a cell, by the name that `cell` has. */
  declare cellWidgets: Widgets;
  /** Tag names of web components for a header, by the name that `header` has. */
  declare headerWidgets: Widgets;
  /** The tag of a web component for the cells of every column that has none of its own. */
  declare defaultCell: string;
  /** The tag of a web component for the header of every column that has none of its own. */
  declare defaultHeader: string;
  /** Functions that compare two values, by a type of data, or by the name that `sort` has. */
  declare sortTypes: SortTypes;
  /** Puts all rows in order, instead of what the grid does. */
  declare sortRows: SortRows | undefined;
  /** How texts are sorted. `false` for the plain order of MongoDB. Default: as in the language. */
  declare collation: Collation | false | undefined;
  /** What the reader has changed: plain JSON, to read, to set and to save. */
  declare state: GridState;
  /** The keys of the chosen rows. */
  declare values: readonly RowKey[];

  protected override readonly component = "data-grid";
  protected override readonly componentStyles = {
    base: dataGridBase,
    forcedColors: dataGridForcedColors,
  };

  /** All columns, also those that are hidden. */
  #known: readonly ShownColumn[] = [];
  /** Those that show, with the one for the checkboxes. */
  #columns: readonly ShownColumn[] = [];
  /** The rows that say which columns there are, and what is in them. */
  #sample: readonly object[] = [];
  /** Whether `rows` is for the order and the filters from before, so that all have to come again. */
  #isOld = false;
  /** The rows that came with `show`. */
  #given: readonly object[] | undefined;
  /** Whether the grid was busy with its server. */
  #wasBusy = false;
  #pause: ReturnType<typeof setTimeout> | undefined;
  /** The rows that match, in the order of the data. */
  #matching: readonly object[] = [];
  /** The same rows in the order of the reader. */
  #all: SparseRows = [];
  /** Those of them that are on this page. */
  #rows: SparseRows = [];
  #page: Page = { page: 1, pages: 1, start: 0, end: 0 };
  #pageSize: number | undefined;
  /** The parts of the toolbar that have been asked for. */
  #loaded: string | undefined;
  /** Whether another page has to start at its top. */
  #isTurned = false;
  #language = "";
  /** Where the columns stay, with the checkboxes. */
  #pins: readonly (Pin | undefined)[] = [];
  #covered: Covered = { start: 0, end: 0, stays: new Set() };
  /** The width that the reader is choosing now. */
  #preview: GridResizeDetail | undefined;
  /** What the reader has done with the columns, as text. */
  #arranged = "";
  /** The order that the rows have now, as text. */
  #sorted = "";
  /** The filters that the rows have now, as text. */
  #filtered = "";
  /** Whether the reader has filtered, and has to hear how many rows there are. */
  #isCounting = false;
  /** The chosen rows, to look them up. */
  #chosen: ReadonlySet<RowKey> = new Set();
  /** The row that was chosen last, where a range starts. */
  #from: RowKey | undefined;
  /** What a screen reader hears. */
  #status = "";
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
  readonly #loader = new RowLoader({
    warn: this.#warn,
    ask: ({ first, last }, signal) => {
      const show = (rows: readonly object[], total: number): void => {
        if (signal.aborted) return;
        this.#loader.answer(signal, rows.length, total);
        // What is missing in it is still to come. The type says what a page may count on.
        this.rows = withRows(this.#isOld ? [] : this.rows, first, rows) as readonly object[];
        this.#given = this.rows;
        this.#isOld = false;
        this.total = total;
      };
      const [sort, filters] = [this.#sort, this.#filters];
      const detail: GridLoadDetail = { first, last, sort, filters, signal, show };
      this.dispatchEvent(new CustomEvent("cuttle-load", { detail }));
    },
  });
  readonly #sizes = new ResizeObserver(() =>
    requestAnimationFrame(() => {
      this.#layout();
      this.#draw();
    }),
  );
  readonly #filterPopup = new FilterPopup({
    host: this,
    element: () => this.shadowRoot?.querySelector<HTMLElement>('[part="popup"]') ?? null,
    header: (key) => this.#head?.children[this.#placeOfKey(key)],
    infoOf: (key) => {
      const column = this.#columns.find((one) => one.key === key);
      return column && canFilter(column) ? this.#infoOf(column) : undefined;
    },
    isOwn: (key) => Boolean(this.#columns.find((one) => one.key === key)?.menuTag),
    focusHeader: (key) => this.#go(0, this.#placeOfKey(key)),
    update: () => this.requestUpdate(),
    warn: this.#warn,
  });
  readonly #drag = new ColumnDrag({
    root: () => this.shadowRoot,
    columns: () => this.#columns,
    order: () => this.#keysInOrder(),
    arranged: (order) => this.#arrange(order),
    covered: () => this.#covered,
    isRtl: () => this.matches(":dir(rtl)"),
    commit: (key, order) => this.#moveTo(key, order),
    update: () => this.requestUpdate(),
  });
  /** Whether the column with the focus has to come into view, after the reader has moved it. */
  #isAway = false;
  readonly #resizer = new Resizer({
    preview: (key, width) => this.#show(width === undefined ? undefined : { key, width }),
    commit: (key, width) => this.#resize({ key, width }),
  });

  constructor() {
    super();
    this.label = "";
    this.size = "medium";
    this.striped = false;
    this.borders = "all";
    this.locale = "";
    this.rowKey = "id";
    this.timeZone = "";
    this.emptyLabel = "No rows";
    this.yesLabel = "Yes";
    this.noLabel = "No";
    this.chooseLabel = "Choose";
    this.chooseAllLabel = "Choose all rows";
    this.ascendingLabel = "ascending";
    this.descendingLabel = "descending";
    this.unsortedLabel = "not sorted";
    this.choose = "none";
    this.rows = [];
    this.schema = undefined;
    this.uiSchema = {};
    this.columnOrder = [];
    this.formatters = {};
    this.cellWidgets = {};
    this.headerWidgets = {};
    this.defaultCell = "";
    this.defaultHeader = "";
    this.noMatchesLabel = "No rows match the filters";
    this.countLabel = "{shown} of {all} rows";
    this.server = false;
    this.total = undefined;
    this.loading = false;
    this.error = "";
    this.loadingLabel = "Loading rows";
    this.retryLabel = "Try again";
    this.rowsLabel = "{all} rows";
    this.choosePageLabel = "Choose the rows of this page";
    this.filterLabel = "Filter";
    this.filteredLabel = "filtered";
    this.filterChips = "auto";
    this.labels = {};
    this.toolbar = [];
    this.toolbarWidgets = {};
    this.pageSizes = [];
    this.page = 1;
    this.filterTypes = {};
    this.filterMenus = {};
    this.createFilter = undefined;
    this.sortTypes = {};
    this.sortRows = undefined;
    this.collation = undefined;
    this.state = {};
    this.values = [];
  }

  /** The rows as the reader has them: those that match, in the order of the reader. Only to read. */
  get view(): readonly object[] {
    return this.#present;
  }
  /** The keys of the columns that come first, in this order. Setting it later wins over the order of the reader. */
  get columnOrder(): readonly string[] {
    return this.#columnOrder;
  }
  set columnOrder(columnOrder: readonly string[]) {
    this.#columnOrder = columnOrder;
    // A page can set a saved state together with this. Then the saved order is the one that counts.
    if (this.#used?.columnOrder && this.#used === this.state) this.state = withoutOrder(this.state);
  }

  /** The rows of the reader that the grid has. */
  get #present(): readonly object[] {
    return present(this.#all);
  }
  /** With `server`: asks for all rows again, such as after a change. The reader stays at the same place. */
  reload(): void {
    this.#forget();
    this.requestUpdate();
  }
  /** The rows are not those that the reader wants now. */
  #forget(): void {
    this.#loader.stop();
    this.#isOld = this.server;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#watch();
    if (this.hasUpdated && this.server) this.requestUpdate();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#sizes.disconnect();
    this.#loader.stop();
    clearTimeout(this.#pause);
    this.#resizer.stop();
    this.#drag.stop();
    this.#filterPopup.close({ focus: false });
    this.#preview = undefined;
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
    const has = (names: readonly string[]): boolean => names.some((name) => changed.has(name));
    const language = languageOf(this, this.locale);
    this.#used = this.state;
    const arranged = JSON.stringify([
      this.state.visible,
      this.state.columnOrder,
      this.state.pinned,
    ]);
    if (changed.has("rows") && this.rows !== this.#given) this.#isOld = false;
    if (!this.server) this.#sample = this.rows;
    else if (has(["rows", "server"])) {
      const rows = present(this.rows);
      // Without a row that matches, the columns stay.
      if (rows.length > 0) this.#sample = rows;
    }
    const isOther = has(FOR_COLUMNS) || language !== this.#language || arranged !== this.#arranged;
    const isMoved = arranged !== this.#arranged || changed.has("columnOrder");
    if (this.hasUpdated && isMoved) this.#drag.remember();
    this.#arranged = arranged;
    this.#language = language;
    const active = this.#columns[this.#active.column]?.key;
    if (isOther) {
      const before = this.#columns.map(({ key }) => key);
      this.#readColumns();
      this.#drag.changed(before);
    }
    this.#pins = pinsOf(this.#columns);
    // The focus stays in its column.
    const at = this.#columns.findIndex(({ key }) => key === active);
    if (this.#hasFocus && at !== -1) this.#active = { ...this.#active, column: at };
    const filtered = JSON.stringify(this.#filters);
    const isFiltered = isOther || changed.has("createFilter") || filtered !== this.#filtered;
    if (isFiltered && !this.server) this.#filter();
    const wasFiltered = this.#filtered;
    this.#filtered = filtered;
    const sorted = JSON.stringify(this.#sort);
    const size = pageSizeOf(this.pageSizes, this.state.pageSize);
    const isTurned = changed.has("page") || size !== this.#pageSize;
    this.#pageSize = size;
    const isNew = wasFiltered !== filtered || sorted !== this.#sorted;
    // Another filter or order starts at the first page, unless the app says which one.
    if (this.hasUpdated && isNew && !changed.has("page")) this.page = 1;
    const isAnswered = changed.has("rows") && this.rows !== this.#given;
    const isAsked = this.server && this.hasUpdated && isNew && !isAnswered;
    if (isAsked) this.#forget();
    if (this.server) this.#place();
    else if (isFiltered || has(FOR_ORDER) || sorted !== this.#sorted) this.#order();
    else if (isTurned) this.#turn();
    const isAtTop = isTurned || isAsked;
    if (isAtTop && this.#active.row > 0) this.#active = { ...this.#active, row: 1 };
    this.#isTurned ||= isAtTop;
    this.#sorted = sorted;
    if (this.#isCounting && !this.#isOld) {
      this.#status = this.#countText();
      this.#isCounting = false;
    }
    if (changed.has("values")) this.#chosen = new Set(this.values);
    this.#active = {
      row: Math.min(this.#active.row, this.#rows.length),
      column: Math.max(0, Math.min(this.#active.column, this.#columns.length - 1)),
    };
  }
  /** Reads the columns from the data and the settings. */
  #readColumns(): void {
    const known = shownColumnsOf({
      rows: this.#sample,
      schema: this.schema,
      uiSchema: this.uiSchema,
      columnOrder: [...(this.state.columnOrder ?? []), ...this.columnOrder],
      visible: this.state.visible ?? {},
      pinned: this.state.pinned,
      rowKey: this.rowKey,
      timeZone: this.timeZone,
      language: this.#language,
      yes: this.yesLabel,
      no: this.noLabel,
      formatters: this.formatters,
      cellWidgets: this.cellWidgets,
      headerWidgets: this.headerWidgets,
      defaultCell: this.defaultCell,
      defaultHeader: this.defaultHeader,
      filterTypes: this.filterTypes,
      filterMenus: this.filterMenus,
      widgets: this.#widgets,
      warn: this.#warn,
    });
    // A server does not know what the page calculates, unless its order has a name.
    this.#known = this.server
      ? known.map((one) =>
          one.derived && one.sort === undefined ? { ...one, sort: false as const } : one,
        )
      : known;
    this.#columns = this.#arrange(this.#keysInOrder());
  }
  /** The columns that show with an order of all keys. */
  #arrange(order: readonly string[]): readonly ShownColumn[] {
    const shown = new Map(
      this.#known.filter(({ isShown }) => isShown).map((column) => [column.key, column]),
    );
    const columns = inPlace(order.flatMap((key) => shown.get(key) ?? []));
    return this.choose === "several" ? this.#withChoose(columns, order) : columns;
  }
  #withChoose(
    columns: readonly ShownColumn[],
    columnOrder: readonly string[],
  ): readonly ShownColumn[] {
    const settings = this.uiSchema[CHOOSE_KEY] ?? {};
    const { cell, header } = settings;
    return withChoose(columns, {
      settings,
      columnOrder,
      cellTag: this.#widgets.tagOf(this.cellWidgets, cell, "cellWidgets"),
      headerTag: this.#widgets.tagOf(this.headerWidgets, header, "headerWidgets"),
      language: this.#language,
      timeZone: this.timeZone,
    });
  }
  /** The column of the data at a place. The one with the checkboxes is none. */
  #columnAt({ column }: Pick<Place, "column">): ShownColumn | undefined {
    const found = this.#columns[column];
    return isChoose(found) ? undefined : found;
  }
  get #sort(): Sort {
    return this.state.sort ?? {};
  }
  get #filters(): Filters {
    return this.state.filters ?? {};
  }
  /** Finds the rows that match. */
  #filter(): void {
    this.#matching = filteredRows({
      rows: this.rows,
      filters: this.#filters,
      columns: this.#known,
      createFilter: this.createFilter,
      textOf: (key, row) => this.#textOf(key, row),
      warn: this.#warn,
    });
  }
  #countText(): string {
    const format = new Intl.NumberFormat(this.#language);
    if (this.server)
      return this.total === undefined
        ? ""
        : this.rowsLabel.replace("{all}", format.format(this.total));
    return this.countLabel
      .replace("{shown}", format.format(this.#all.length))
      .replace("{all}", format.format(this.rows.length));
  }
  /** Puts the rows of a server at their place, with room for those that are still to come. */
  #place(): void {
    const rows = this.#isOld ? [] : this.rows;
    // Until the server has said it, there is room for what the grid asks first.
    const least = (this.#pageSize ?? BLOCK) * Math.max(1, this.#pageSize ? this.page : 1);
    this.#all = sized(rows, Math.max(0, this.total ?? (rows.length || least)));
    this.#turn();
  }
  /** Whether the server still has to say how many rows there are. */
  get #isWaiting(): boolean {
    return (
      this.server && !this.error && (this.#isOld || (this.total ?? this.rows[0]) === undefined)
    );
  }
  /** Asks the server for the rows in view that are missing. */
  readonly #need = (): void => {
    clearTimeout(this.#pause);
    this.#pause = undefined;
    if (!this.server || !this.isConnected) return;
    const { start, end } = this.#page;
    const size = this.#pageSize;
    const { first, last } =
      size === undefined ? rowsInView(this.#view(), MORE) : { first: start, last: end - 1 };
    if (this.error) this.#loader.stop();
    else if (this.#rowHeight > 0)
      this.#loader.need({
        first,
        last: Math.min(last, first + Math.max(MOST, size ?? 0)),
        count: this.#all.length,
        size: size ?? BLOCK,
        has: (index) => this.#all[index] !== undefined,
      });
    const { isBusy } = this.#loader;
    if (isBusy === this.#wasBusy) return;
    this.#wasBusy = isBusy;
    this.loading = isBusy;
    // Without columns the reader sees that it is loading, and hears that already. The same for an error.
    if (isBusy) this.#status = this.#columns.length > 0 ? this.loadingLabel : "";
    else if (!this.error) this.#status = this.#countText();
  };
  /** Tries again. The button goes away, and would take the focus with it. */
  readonly #retry = (): void => {
    this.error = "";
    this.focus();
  };
  /** Puts the rows in order. The focus stays on its row. */
  #order(): void {
    const before = this.#active.row - 1;
    const row = this.#rows[before];
    const usual = (rows: readonly object[], sort: Sort): readonly object[] =>
      sortedRows({
        rows,
        sort,
        columns: this.#known,
        sortTypes: this.sortTypes,
        collation: this.collation,
        language: this.#language,
        textOf: (key, one) => this.#textOf(key, one),
        warn: this.#warn,
      });
    this.#all =
      this.sortRows?.(this.#matching, this.#sort, usual) ?? usual(this.#matching, this.#sort);
    this.#turn();
    if (!row) return;
    const key = this.#keyOf(row);
    const same = this.#rows.indexOf(row);
    const after =
      same === -1 && isRowKey(key) ? this.#rows.findIndex((one) => this.#keyOf(one) === key) : same;
    if (after === -1) return;
    this.#pool.move(before, after);
    this.#active = { ...this.#active, row: after + 1 };
  }
  /** Takes the rows of the page that shows. */
  #turn(): void {
    const size = this.#pageSize;
    this.#page = pageAt({ count: this.#all.length, size, page: this.page });
    const { page, start, end } = this.#page;
    // Without pages it stays, because the sizes can still come.
    if (size !== undefined) this.page = page;
    this.#rows = size === undefined ? this.#all : this.#all.slice(start, end);
  }
  #textOf(key: string, row: object): string {
    const column = this.#known.find((one) => one.key === key);
    if (!column) return "";
    return this.#write(column, row, Date.now()).text;
  }
  #write(column: ShownColumn, row: object, now: number): { value: unknown; text: string } {
    const value = column.derived ? undefined : valueAt(row, column.key);
    const { formatters } = this;
    return { value, text: textOf({ value, row, column, formatters, now, warn: this.#warn }) };
  }
  #keyOf(row: object | undefined): unknown {
    return row && valueAt(row, this.rowKey);
  }
  protected override render(): unknown {
    const label = this.getAttribute("aria-label") ?? (this.label || nothing);
    return html`<div
      part="base"
      data-size=${this.size}
      data-borders=${this.borders}
      ?data-striped=${this.striped}
    >
      ${this.#toolbar()}
      <span class="edge" tabindex="-1"></span>
      <div class="view">
        <div
          part="grid"
          role="grid"
          tabindex=${this.#columns.length > 0 ? -1 : 0}
          aria-label=${label}
          aria-rowcount=${this.#all.length + 1}
          aria-busy=${this.loading ? "true" : nothing}
          aria-colcount=${this.#columns.length}
          aria-multiselectable=${this.choose === "several" ? "true" : nothing}
          @scroll=${this.#scrolled}
          @pointerdown=${this.#pressed}
          @focusin=${this.#entered}
          @focusout=${this.#left}
          @keydown=${this.#keyPressed}
          @click=${this.#clicked}
          @dblclick=${this.#clicked}
          @grid-header=${this.#headerReady}
        >
          <div class="head" role="rowgroup" @touchmove=${this.#drag.touchMoved}>
            <div part="header-row" role="row" aria-rowindex="1">
              ${this.#columns.map((column, index) =>
                isChoose(column)
                  ? checkboxCell("header", this.#chooseAll(), {
                      number: index + 1,
                      pin: this.#pins[index],
                      slot: column.headerTag && `header-${column.key}`,
                    })
                  : headerCell(column, {
                      number: index + 1,
                      pin: this.#pins[index],
                      isResizing: this.#preview?.key === column.key,
                      isMoving: this.#drag.key === column.key,
                      info: this.#headerInfo(column),
                      filteredLabel: this.filteredLabel,
                    }),
              )}
            </div>
          </div>
          <div class="body" role="rowgroup"></div>
        </div>
        <div part="moving-frame" hidden></div>
        <div part="drop-line" hidden></div>
        <div role="status">${this.#nothing()}</div>
      </div>
      <div class="status" role="status">${this.#status}</div>
      <span class="edge" tabindex="-1"></span>
      ${this.#problem()} ${this.#pages()}
      <div class="probe"></div>
      ${this.#menuPopup()}
    </div>`;
  }
  /** What the reader sees without rows. */
  #nothing(): unknown {
    // Without columns there are no skeletons to show.
    const isBlank = this.#rows.length === 0 || (this.server && this.#columns.length === 0);
    if (!isBlank || this.error) return nothing;
    const isFiltered = this.server ? Object.keys(this.#filters).length > 0 : this.rows.length > 0;
    const text = isFiltered
      ? this.noMatchesLabel
      : html`<slot name="empty">${this.emptyLabel}</slot>`;
    return html`<div part="empty">
      ${
        this.loading || this.#isWaiting
          ? html`<slot name="loading">${this.loadingLabel}</slot>`
          : text
      }
    </div>`;
  }
  #problem(): unknown {
    if (!this.error) return nothing;
    return html`<div part="error">
      <span part="error-text" role="alert"><slot name="error">${this.error}</slot></span>
      ${
        this.server
          ? html`<button part="retry" type="button" @click=${this.#retry}>
              <slot name="retry">${this.retryLabel}</slot>
            </button>`
          : nothing
      }
    </div>`;
  }
  /** The place of the toolbar. What is in it loads when there is something. */
  #toolbar(): unknown {
    const tools = this.#toolsNow();
    const own = this.toolbar.filter((name) => this.#isOwnTool(name));
    const changed = (): void => this.requestUpdate();
    return html`<cuttle-grid-toolbar
      part="toolbar"
      exportparts="content: toolbar-content, count: toolbar-count, chips: filter-chips, columns: toolbar-columns, export: toolbar-export, chip: filter-chip, clear-all: filter-clear-all"
      ?hidden=${!tools}
      .tools=${tools}
    >
      <slot name="toolbar-start" slot="start" @slotchange=${changed}></slot>
      ${own.map((name) => html`<slot name=${`tool-${name}`} slot=${`tool-${name}`}></slot>`)}
      <slot name="toolbar-end" slot="end" @slotchange=${changed}></slot>
    </cuttle-grid-toolbar>`;
  }
  #isOwnTool(name: string): boolean {
    return Object.hasOwn(this.toolbarWidgets, name) || !TOOLS.includes(name);
  }
  /** What the toolbar shows and does, or nothing without a toolbar. */
  #toolsNow(): GridTools | undefined {
    const filtered = this.#known.filter(({ key }) => Object.hasOwn(this.#filters, key));
    const isHidden = this.filterChips !== "never" && filtered.some(({ isShown }) => !isShown);
    const showsChips = filtered.length > 0 && (isHidden || this.toolbar.includes("filters"));
    const isSlotted = this.querySelector(
      ':scope > [slot="toolbar-start"], :scope > [slot="toolbar-end"]',
    );
    if (!showsChips && !isSlotted && !this.toolbar.some((name) => name !== "filters"))
      return undefined;
    return {
      items: this.toolbar,
      own: this.toolbar.filter((name) => this.#isOwnTool(name)),
      showsChips,
      label: this.label,
      labels: this.labels,
      count: this.#countText(),
      amounts: this.server
        ? {
            ...(this.total === undefined ? {} : { shown: this.total }),
            ...(this.total === undefined || Object.keys(this.#filters).length > 0
              ? {}
              : { all: this.total }),
          }
        : undefined,
      language: this.#language,
      columns: this.#known,
      order: this.#keysInOrder(),
      shown: this.#columns.filter((column) => !isChoose(column)),
      rows: this.server ? this.#present : this.rows,
      view: this.#present,
      values: this.values,
      isChosen: (row) => {
        const key = this.#keyOf(row);
        return isRowKey(key) && this.#chosen.has(key);
      },
      state: this.state,
      filterTypes: this.filterTypes,
      textOf: (column, row) => this.#write(column, row, Date.now()).text,
      change: (update) => this.#change(update(this.state)),
      filterBy: (changes) => this.#filterBy(changes),
      exports: (detail: GridExportDetail) =>
        this.dispatchEvent(new CustomEvent("cuttle-export", { detail, cancelable: true })) &&
        this.#hasAll(detail),
      focusGrid: () => this.focus(),
    };
  }
  /** Whether the grid has all rows for a file. It never makes one with only a part of them. */
  #hasAll({ rows }: GridExportDetail): boolean {
    if (!this.server) return true;
    const keys = new Set(this.#present.map((row) => this.#keyOf(row)));
    const isThere =
      rows === "chosen"
        ? this.values.every((value) => keys.has(value))
        : isWhole(this.#all) && (rows === "shown" || Object.keys(this.#filters).length === 0);
    if (!isThere)
      this.#warn("It does not have all rows. Stop cuttle-export, and make the file on the server.");
    return isThere;
  }
  /** The bar with the pages, when the app has set how many rows they can have. */
  #pages(): unknown {
    const size = this.#pageSize;
    if (size === undefined) return nothing;
    const paging: GridPaging = {
      ...this.#page,
      sizes: this.pageSizes,
      size,
      count: this.#all.length,
      labels: this.labels,
      language: this.#language,
      go: (page, pageSize) => this.#goToPage({ page, pageSize }),
    };
    return html`<cuttle-grid-pages
      part="pages"
      exportparts="content: pages-content, size: page-size, range: page-range, pagination"
      .paging=${paging}
    ></cuttle-grid-pages>`;
  }
  #goToPage(detail: GridPageDetail): void {
    this.page = detail.page;
    if (detail.pageSize !== this.#pageSize)
      this.#change({ ...this.state, pageSize: detail.pageSize });
    this.dispatchEvent(new CustomEvent("cuttle-page", { detail }));
  }
  /** Loads the parts that are used, and gives the widgets of the app the grid. */
  #loadParts(): void {
    const needsToolbar = this.shadowRoot?.querySelector("cuttle-grid-toolbar:not([hidden])");
    const items = this.toolbar.filter((name) => !this.#isOwnTool(name)).join(" ");
    if (needsToolbar && this.#loaded !== items) {
      this.#loaded = items;
      void this.#load(async () => (await import("./toolbar.js")).loadToolbar(items.split(" ")));
    }
    if (this.#pageSize !== undefined && !customElements.get("cuttle-grid-pages"))
      void this.#load(async () => (await import("./pages-bar.js")).loadPages());
    const slots = new Set<string>();
    for (const name of this.toolbar) {
      const tag =
        this.#isOwnTool(name) && this.#widgets.tagOf(this.toolbarWidgets, name, "toolbarWidgets");
      if (!tag) continue;
      slots.add(`tool-${name}`);
      this.#widgets.show(`tool-${name}`, tag, { grid: this });
    }
    this.#widgets.clear("tool-", slots);
  }
  async #load(load: () => Promise<void>): Promise<void> {
    try {
      await load();
    } catch (error) {
      this.#warn(`A part of the grid did not load: ${String(error)}`);
    }
  }
  /** What a header shows and does. */
  #headerInfo(column: ShownColumn): HeaderInfo {
    const { key, title, description, settings, isNumeric, sort } = column;
    const order = Object.keys(this.#sort);
    return {
      title,
      description,
      key,
      settings,
      isNumeric,
      isSortable: sort !== false,
      direction: this.#sort[key],
      sortPlace: order.length > 1 && order.includes(key) ? order.indexOf(key) + 1 : undefined,
      setSort: (direction, isMore = false) =>
        this.#sortBy(key, withDirection(this.#sort, key, direction, isMore)),
      canFilter: canFilter(column),
      filterLabel: `${this.filterLabel}: ${title}`,
      filter: Object.hasOwn(this.#filters, key) ? this.#filters[key] : undefined,
      setFilter: (query) => this.#filterBy({ [key]: query }),
      isFilterOpen: this.#filterPopup.isOpen(key),
      openFilter: () => void this.#filterPopup.open(key),
      toggleFilter: () => this.#filterPopup.toggle(key),
    };
  }
  /** Our header in a component of the page has come, or has another name. */
  readonly #headerReady = (event: Event): void => {
    event.stopPropagation();
    const [header] = event.composedPath();
    if (!(header instanceof Node) || header.getRootNode() !== this.shadowRoot) this.requestUpdate();
  };
  /** What only is known when the headers of the page are there. */
  #nameHeaders(): void {
    for (const [at, column] of this.#columns.entries()) {
      if (isChoose(column)) continue;
      const { sort, headerTag } = column;
      const place = { row: 0, column: at };
      const cell = this.#cellAt(place);
      const ours = headerTag ? gridHeaderIn(this.#widgetIn(place)) : undefined;
      cell?.toggleAttribute("data-sortable", sort !== false && (!headerTag || Boolean(ours)));
      // Its title, and not what else the page has put in it.
      if (ours) cell?.setAttribute("aria-label", ours.name);
      else cell?.removeAttribute("aria-label");
    }
  }
  /** The popup for the menu of a filter: ours, or a slot for one of the app. */
  #menuPopup(): unknown {
    const { key, info } = this.#filterPopup.menu ?? {};
    const column = this.#known.find((one) => one.key === key);
    const labels: FilterLabels = { ...this.labels, yes: this.yesLabel, no: this.noLabel };
    const own = html`<cuttle-grid-filter
      exportparts="condition: filter-condition, field: filter-field, clear: filter-clear, apply: filter-apply"
      .filter=${info}
      .labels=${labels}
    ></cuttle-grid-filter>`;
    return html`<div
      part="popup"
      popover="manual"
      role="dialog"
      tabindex="-1"
      aria-label=${column ? `${this.filterLabel}: ${column.title}` : nothing}
      @focusout=${this.#filterPopup.left}
    >
      ${column?.menuTag ? html`<slot name="filter-menu"></slot>` : info ? own : nothing}
    </div>`;
  }
  /** What the checkbox in the header shows. */
  #chooseAll(): ChoiceInfo {
    const keys = this.#choices.map((row) => this.#keyOf(row));
    const checked = ({ all: true, some: "mixed", none: false } as const)[
      chosenIn(this.#chosen, keys)
    ];
    return {
      checked,
      label: this.server && this.#pageSize ? this.choosePageLabel : this.chooseAllLabel,
      isDisabled: !isWhole(this.#choices),
      row: undefined,
    };
  }
  /** What the checkbox in the header is about. A server only gives a page at a time. */
  get #choices(): SparseRows {
    return this.server ? this.#rows : this.#all;
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#layout();

    const headers = new Set<string>();
    for (const column of this.#columns) {
      if (!column.headerTag) continue;
      const slot = `header-${column.key}`;
      headers.add(slot);
      const info = isChoose(column)
        ? { choice: this.#chooseAll() }
        : { header: this.#headerInfo(column) };
      this.#widgets.show(slot, column.headerTag, info);
    }
    this.#widgets.clear("header-", headers);
    this.#nameHeaders();
    this.#showMenu();
    this.#loadParts();
    this.#watch();
    if (this.#isTurned) this.#grid?.scrollTo({ top: 0 });
    this.#isTurned = false;
    this.#draw(true);
    // The row with the focus may have gone, or the first columns have come.
    const focus = this.shadowRoot?.activeElement;
    const isElsewhere = focus !== this.#stop && focus?.matches('.cell, [role="checkbox"]');
    const isLost =
      !this.#grid?.matches(":focus-within") || this.#grid.matches(":focus") || isElsewhere;
    if (this.#hasFocus && isLost) this.focus();
    if (this.#isAway) this.#reveal();
    this.#isAway = false;
    this.#drag.settle();
  }
  /** Sets the widths of the columns, and where they stay. */
  #layout(): void {
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    const [grid, head] = [this.#grid, this.#head];
    if (!base || !grid || !head) return;
    const preview = this.#preview && { [this.#preview.key]: this.#preview.width };
    const chosen = { ...this.state.widths, ...preview };
    const { columns, atLeast, sum, hasRest } = widthsOf(this.#columns, chosen);
    base.style.setProperty("--_columns", columns);
    base.style.setProperty("--_width", atLeast);
    base.style.setProperty("--_rest", hasRest ? "block" : "none");
    // Without room beside it, the last column is at the line around the grid.
    base.toggleAttribute("data-rest", hasRest && sum < grid.clientWidth);
    const widths = this.#pins.some(Boolean)
      ? Array.from(head.children, (one) => one.getBoundingClientRect().width)
      : [];
    // What the reader has pinned goes first, and the last one before the others.
    const first = Object.keys(this.state.pinned ?? {})
      .toReversed()
      .map((key) => this.#placeOfKey(key))
      .filter((at) => at !== -1);
    this.#covered = placePins(base, { widths, pins: this.#pins, room: grid.clientWidth, first });
  }
  /** Shows a width while the reader is choosing it. */
  #show(preview: GridResizeDetail | undefined): void {
    const isOther = this.#preview?.key !== preview?.key;
    this.#preview = preview;
    this.#layout();
    if (isOther) this.requestUpdate();
  }
  /** Gives the menu of the app what it shows, and closes a menu that has lost its column. */
  #showMenu(): void {
    const { key } = this.#filterPopup.menu ?? {};
    const column = this.#columns.find((one) => one.key === key);
    if (column?.menuTag)
      this.#widgets.show("filter-menu", column.menuTag, { filter: this.#infoOf(column) });
    else this.#widgets.clear("filter-menu");
    if (key !== undefined && !column) this.#filterPopup.close({ focus: false });
  }
  #infoOf(column: ShownColumn): FilterInfo {
    return filterInfoOf({
      column,
      rows: this.#sample,
      filters: this.#filters,
      filterTypes: this.filterTypes,
      setFilters: (changes) => this.#filterBy(changes),
      close: () => this.#filterPopup.close(),
    });
  }
  /** The place of a column in a row, or `-1`. */
  #placeOfKey(key: string | undefined): number {
    return this.#columns.findIndex((one) => one.key === key);
  }
  /** Filters for the reader, unless the page stops it. */
  #filterBy(changes: FilterChanges): void {
    const state = withFilters(this.state, changes);
    if (JSON.stringify(state.filters) === JSON.stringify(this.state.filters)) return;
    const detail: GridFilterDetail = { filters: state.filters ?? {} };
    if (!this.dispatchEvent(new CustomEvent("cuttle-filter", { detail, cancelable: true }))) return;
    this.#isCounting = true;
    this.#change(state);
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
      count: this.#rows.length,
    };
  }
  /** Draws the rows in view, and the one with the tab stop. All again when something changed. */
  #draw(isNew = false): void {
    const body = this.#body;
    if (!body || !this.isConnected) return;
    const height = this.shadowRoot?.querySelector(".probe")?.getBoundingClientRect().height ?? 0;
    const refill = isNew || height !== this.#rowHeight;
    this.#rowHeight = height;
    if (height === 0 && this.#grid?.clientHeight)
      this.#warn("--cuttle-grid-row-height is not a length. Give it one, such as 32px.");
    // Without columns a row has nothing in it.
    const hasRows = !this.server || this.#columns.length > 0;
    const full = hasRows ? this.#rows.length * height : 0;
    body.style.height = `${full}px`;
    if (full > HIGHEST)
      this.#warn("It has more rows than a browser can scroll through. Set pageSizes.");
    const { first, last } = rowsInView(this.#view(), MORE);
    const end = Math.min(last, first + MOST - 1);
    if (end < last) this.#warn("It draws too many rows at once. Give it a height.");
    const length = hasRows ? Math.max(0, end - first + 1) : 0;
    const indexes = Array.from({ length }, (_, at) => first + at);
    const active = this.#active.row - 1;
    if (height > 0 && active >= 0 && active < first) indexes.unshift(active);
    if (height > 0 && active > end) indexes.push(active);
    const kept = this.#hasFocus ? this.#pool.get(active) : undefined;
    this.#pool.show(body, indexes, { kept, refill });
    this.#markStop();
    // What a fast scroll goes past is not needed.
    clearTimeout(this.#pause);
    if (isNew) this.#need();
    else if (this.server) this.#pause = setTimeout(this.#need, PAUSE);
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
    const row = this.#rows[index];
    if (!row && !this.server) return;
    const turn = index % 2 === 0 ? "odd" : "even";
    element.part.value = `row row-${turn}`;
    element.role = "row";
    element.ariaRowIndex = String(this.#page.start + index + 2);
    element.toggleAttribute("data-odd", index % 2 === 0);
    element.style.top = `${index * this.#rowHeight}px`;
    if (!row) {
      this.#fillLater(element, `cell cell-${turn}`);
      return;
    }
    const rowKey = this.#keyOf(row);
    const canChoose = isRowKey(rowKey);
    const isChosen = canChoose && this.#chosen.has(rowKey);
    element.part.toggle("row-selected", isChosen);
    const names = `cell cell-${turn}${isChosen ? " cell-selected" : ""}`;
    if (this.choose === "none") element.removeAttribute("aria-selected");
    else element.setAttribute("aria-selected", String(isChosen));
    element.toggleAttribute("data-choosable", this.choose !== "none" && canChoose);
    if (this.choose !== "none" && !canChoose)
      this.#warn(
        `A row without "${this.rowKey}" cannot be chosen. Set row-key to a key that has it.`,
      );
    const start = this.#slotOf(element);
    const slots = new Set<string>();
    const now = Date.now();
    const choice = { checked: isChosen, isDisabled: !canChoose, label: this.#chooseName(row), row };
    const cells = this.#columns.map((column, at) => {
      const pin = this.#pins[at];
      const slot = `${start}${column.key}`;
      if (column.cellTag) slots.add(slot);
      if (isChoose(column)) {
        if (column.cellTag) this.#widgets.show(slot, column.cellTag, { choice });
        const place = { number: at + 1, pin, slot: column.cellTag && slot };
        return checkboxCell(names, choice, place);
      }
      const { key, cellTag, isNumeric, settings, language, timeZone } = column;
      const { value, text } = this.#write(column, row, now);
      const shown = html`<span class="text">${text}</span>`;
      if (cellTag) {
        const cell = { value, text, row, key, language, timeZone };
        this.#widgets.show(slot, cellTag, { cell });
      }
      return html`<div
        part=${`${names} ${partOf(key)}${key === this.#drag.key ? " cell-moving" : ""}`}
        class="cell"
        role=${settings.rowHeader ? "rowheader" : "gridcell"}
        tabindex="-1"
        aria-colindex=${at + 1}
        ?data-numeric=${isNumeric}
        data-pinned=${pin?.side ?? nothing}
        .style=${pinStyle(pin, at)}
      >
        ${cellTag ? html`<slot name=${slot}>${shown}</slot>` : shown}
      </div>`;
    });
    render(cells, element);
    this.#widgets.clear(start, slots);
  }

  /** A row that is still to come. */
  #fillLater(element: HTMLElement, names: string): void {
    element.removeAttribute("aria-selected");
    element.toggleAttribute("data-choosable", false);
    const cells = this.#columns.map((column, at) => {
      const { isNumeric, key } = column;
      const pin = this.#pins[at];
      // After an error nothing is on its way.
      const isComing = !this.error && !isChoose(column);
      return html`<div
        part=${`${names} ${isChoose(column) ? "column-choose" : partOf(key)}${key === this.#drag.key ? " cell-moving" : ""}`}
        class="cell"
        role="gridcell"
        tabindex="-1"
        aria-colindex=${at + 1}
        aria-label=${this.error ? nothing : this.loadingLabel}
        ?data-numeric=${isNumeric}
        data-pinned=${pin?.side ?? nothing}
        .style=${pinStyle(pin, at)}
      >
        ${isComing ? html`<cuttle-skeleton part="skeleton"></cuttle-skeleton>` : nothing}
      </div>`;
    });
    render(cells, element);
    this.#widgets.clear(this.#slotOf(element));
  }

  /** What the checkbox of a row says: its name, or its key. */
  #chooseName(row: object): string {
    const names = this.#columns.filter(({ settings }) => settings.rowHeader);
    const name = names.map((column) => this.#write(column, row, Date.now()).text).join(" ");
    return `${this.chooseLabel} ${name || String(this.#keyOf(row) ?? "")}`.trim();
  }

  #cellAt({ row, column }: Place): HTMLElement | undefined {
    const parent = row === 0 ? this.#head : this.#pool.get(row - 1);
    const cell = parent?.children[column];
    return cell instanceof HTMLElement ? cell : undefined;
  }
  #markStop(): void {
    // A checkbox has the focus itself, so that a screen reader says whether it is checked.
    const cell = this.#cellAt(this.#active);
    const next = cell?.querySelector<HTMLElement>('[role="checkbox"]') ?? cell;
    if (this.#stop !== next) this.#stop?.setAttribute("tabindex", "-1");
    this.#stop = next;
    next?.setAttribute("tabindex", "0");
  }
  /** The place of the cell that an event is in. */
  #placeOf(event: Event): Place | undefined {
    const cell = event
      .composedPath()
      .find((one) => one instanceof HTMLElement && one.matches(".cell"));
    if (!(cell instanceof HTMLElement) || !this.shadowRoot?.contains(cell)) return undefined;
    const row = Number(cell.parentElement?.ariaRowIndex) - 1;
    return {
      row: row === 0 ? 0 : row - this.#page.start,
      column: Number(cell.getAttribute("aria-colindex")) - 1,
    };
  }
  /** Goes to a cell, or to the closest one that is there. */
  #go(row: number, column: number): void {
    this.#active = {
      row: Math.max(0, Math.min(row, this.#rows.length)),
      column: Math.max(0, Math.min(column, this.#columns.length - 1)),
    };
    this.#reveal();
    this.#stop?.focus({ preventScroll: true });
  }
  /** Scrolls to the cell with the tab stop. The headers do not cover it. */
  #reveal(): void {
    const grid = this.#grid;
    if (!grid) return;
    // Not where a column is on its way.
    this.#drag.finish();
    const { row } = this.#active;
    if (row > 0) {
      const view = this.#view();
      const top = offsetFor(row - 1, view);
      if (Math.abs(top - view.top) >= 1) grid.scrollTop = top;
    }
    this.#draw();
    const cell = this.#cellAt(this.#active)?.getBoundingClientRect();
    // A column that stays is always in view, and covers the others.
    if (!cell || this.#covered.stays.has(this.#active.column)) return;
    // The start of a cell that is too wide matters most.
    const isRtl = this.matches(":dir(rtl)");
    const { start: before, end: after } = this.#covered;
    const left = grid.getBoundingClientRect().left + grid.clientLeft;
    const start = left + (isRtl ? after : before);
    const end = left + grid.clientWidth - (isRtl ? before : after);
    if (isRtl ? cell.right > end : cell.left >= start && cell.right > end)
      grid.scrollLeft += isRtl || cell.width < end - start ? cell.right - end : cell.left - start;
    else if (cell.left < start) grid.scrollLeft += cell.left - start;
  }

  readonly #pressed = (event: PointerEvent): void => {
    this.#isPressed = true;
    // A finger scrolls instead of selecting text.
    this.#pressedAt = event.pointerType === "touch" ? undefined : event;
    this.#filterPopup.pressed(event);
    // Only the button looks pressed then, and not the header around it.
    const isOnFilter = isForFilter(event);
    for (const cell of this.#head?.children ?? [])
      cell.toggleAttribute("data-on-filter", isOnFilter);
    const place = this.#placeOf(event);
    const { key } = (place && this.#columnAt(place)) ?? {};
    if (!place || !key || event.button !== 0) return;
    if (!isOnEdge(event)) {
      const canDrag = place.row === 0 && !isOnFilter && !this.#isOnOther(event, place);
      if (canDrag) this.#drag.begin(event, key);
      return;
    }
    // No text gets selected.
    event.preventDefault();
    const direction = this.matches(":dir(rtl)") ? -1 : 1;
    this.#resizer.start(event, { key, width: this.#widthOf(place), direction });
  };
  #widthOf(place: Place): number {
    return this.#cellAt(place)?.getBoundingClientRect().width ?? 0;
  }
  /** Changes a width for the reader, unless the page stops it. */
  #resize(detail: GridResizeDetail): void {
    const event = new CustomEvent("cuttle-resize", { detail, cancelable: true });
    if (this.dispatchEvent(event)) {
      this.#status = `${this.#columns.find(({ key }) => key === detail.key)?.title}: ${detail.width} px`;
      this.#change(withWidth(this.state, detail));
    }
    this.#show(undefined);
  }
  /** Keeps what the reader has changed, and tells the page. */
  #change(state: GridState): void {
    const before = this.#keysInOrder();
    this.state = state;
    this.#used = state;
    const columnOrder = this.#keysInOrder();
    if (columnOrder.some((key, at) => key !== before[at])) {
      const order: GridReorderDetail = { columnOrder };
      this.dispatchEvent(new CustomEvent("cuttle-reorder", { detail: order }));
    }
    // As it is now, because the app can have answered with another order.
    const detail: GridStateDetail = { state: this.state };
    this.dispatchEvent(new CustomEvent("cuttle-state", { detail }));
  }
  /** Moves a column one place, over those that are hidden. */
  #step(key: string, step: Step): void {
    const order = this.#keysInOrder();
    const next = moved(order, this.#columns, key, step);
    if (next === order) return;
    this.#isAway = true;
    this.#moveTo(key, next);
  }
  #moveTo(key: string, columnOrder: readonly string[]): void {
    this.#change({ ...this.state, columnOrder });
    // Where it is now, because the app can have put it somewhere else.
    const columns = this.#arrange(this.#keysInOrder()).filter((column) => !isChoose(column));
    const at = columns.findIndex((column) => column.key === key);
    const text = (this.labels.place ?? PLACE)
      .replace("{place}", String(at + 1))
      .replace("{count}", String(columns.length));
    this.#status = `${columns[at]?.title}: ${text}`;
  }
  #keysInOrder(): readonly string[] {
    return orderOf(this.#known, [...(this.state.columnOrder ?? []), ...this.columnOrder]);
  }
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
    // The room around a checkbox is for the checkbox too.
    if (this.#isBox(place) && !isIn(event, this.#stop)) this.#stop?.focus();
  };
  readonly #left = ({ relatedTarget }: FocusEvent): void => {
    const isInside =
      relatedTarget instanceof Node &&
      (this.contains(relatedTarget) || this.#grid?.contains(relatedTarget)) &&
      !(relatedTarget instanceof Element && relatedTarget.closest(OUTSIDE));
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
    // The button of a filter does what a button does.
    if (/^(?:Enter| )$/.test(event.key) && isForFilter(event)) return;
    if (event.key === "Tab") this.#tab(event, isInWidget ? widget : undefined);
    else if (isInWidget) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      this.#go(place.row, place.column);
    } else if (event.key === "Enter" || event.key === "F2") {
      const [first] = widget ? focusableIn(widget) : [];
      // Our own header sorts, also in a component of the page. F2 still goes to what is in it.
      const isOurs = place.row === 0 && gridHeaderIn(widget) !== undefined;
      if (first && !(isOurs && event.key === "Enter")) first.focus();
      else if (place.row === 0 && event.key === "Enter") this.#press(place, event);
      else if (event.key === "F2" || event.repeat || this.#isBox(place)) return;
      else this.#tell(place, event);
      event.preventDefault();
    } else if (event.altKey && place.row === 0 && /^Arrow(?:Left|Right)$/.test(event.key)) {
      event.preventDefault();
      const { key } = this.#columnAt(place) ?? {};
      if (!key) return;
      const isWider = (event.key === "ArrowRight") !== this.matches(":dir(rtl)");
      if (event.shiftKey) {
        this.#step(key, isWider ? 1 : -1);
        return;
      }
      const width = this.state.widths?.[key] ?? this.#widthOf(place);
      this.#resize({ key, width: usableWidth(width + (isWider ? STEP : -STEP)) });
    } else if (event.altKey && place.row === 0 && event.key === "ArrowDown") {
      const { key } = this.#columnAt(place) ?? {};
      if (key === undefined) return;
      event.preventDefault();
      void this.#filterPopup.open(key);
    } else if (event.key === " ") {
      event.preventDefault();
      // In another cell it only chooses, and is not a press.
      if (place.row === 0 || this.#isBox(place)) this.#press(place, event);
      else this.#act(place, event);
    } else if (event.key === "a" && (event.ctrlKey || event.metaKey) && this.choose === "several") {
      event.preventDefault();
      const { start, end } = this.#page;
      const isPage = this.server && this.#pageSize !== undefined;
      if (isWhole(this.#choices))
        this.#toggleRange(isPage ? start : 0, (isPage ? end : this.#all.length) - 1, true);
    } else if (this.#moved(event, place)) event.preventDefault();
  };
  readonly #clicked = (event: MouseEvent): void => {
    const place = this.#placeOf(event) ?? this.#besideOf(event);
    if (!place || isOnEdge(event)) return;
    const isBox = this.#isBox(place);
    if (this.#isOnOther(event, place) && !isBox) return;
    // Selecting text is not a press.
    if (place.row > 0 && !isBox && this.#isDrag(event)) return;
    if (event.type === "dblclick") this.#tell(place, event);
    else this.#press(place, event);
  };
  /** Whether it is for something in the cell that can have the focus, such as a button of the page. */
  #isOnOther(event: Event, place: Place): boolean {
    // Up to the cell: what is around it can have the focus too.
    const path = event.composedPath();
    const cell = this.#cellAt(place);
    const inside = cell ? path.slice(0, path.indexOf(cell)) : [];
    return inside.some((one) => one instanceof Element && isFocusable(one));
  }
  /** Where the pointer went down. */
  #pressedAt: { readonly clientX: number; readonly clientY: number } | undefined;
  /** Whether the pointer moved since it went down, to select text. */
  #isDrag({ clientX, clientY, detail }: MouseEvent): boolean {
    const from = this.#pressedAt;
    // The click of a script has no place.
    if (!from || detail === 0) return false;
    return Math.hypot(clientX - from.clientX, clientY - from.clientY) > DRAG;
  }
  /** Whether it is the place of a checkbox. */
  #isBox({ column }: Place): boolean {
    return isChoose(this.#columns[column]);
  }
  /** The row of a press beside the last column, when all columns have a width. */
  #besideOf(event: Event): Place | undefined {
    const row = event.composedPath()[0];
    if (!(row instanceof HTMLElement) || !row.matches('[part~="row"]')) return undefined;
    return { row: Number(row.ariaRowIndex) - 1 - this.#page.start, column: -1 };
  }
  /** Tells the page about a press, and does what it is for, unless the page stops it. */
  #press(place: Place, event: MouseEvent | KeyboardEvent): void {
    if (!this.#tell(place, event)) return;
    const isOnText = this.choose === "several" && place.row > 0 && !this.#isBox(place);
    // With shift, the browser has selected the text up to here.
    if (isOnText && event instanceof MouseEvent && event.shiftKey)
      getSelection()?.removeAllRanges();
    this.#act(place, event);
  }
  /** Whether the page lets it go on. */
  #tell(place: Place, event: MouseEvent | KeyboardEvent): boolean {
    const column = this.#columnAt(place);
    const at = column ? { key: column.key } : {};
    const row = this.#all[this.#page.start + place.row - 1];
    if (place.row > 0 && !row) return true;
    const detail: GridClickDetail =
      place.row === 0 || !row
        ? { area: "header", ...at, event }
        : {
            area: "cell",
            row,
            ...at,
            ...(column && this.#write(column, row, Date.now())),
            event,
          };
    const isDouble = event.type === "dblclick";
    const options = { detail, cancelable: !isDouble };
    return this.dispatchEvent(
      new CustomEvent(isDouble ? "cuttle-dblclick" : "cuttle-click", options),
    );
  }
  /** What a press, Enter on a header or space does: sorts, or chooses. */
  #act({ row, column }: Place, { shiftKey }: { shiftKey: boolean }): void {
    if (row === 0) {
      const { key, sort, headerTag } = this.#columnAt({ column }) ?? {};
      const isOurs = !headerTag || gridHeaderIn(this.#widgetIn({ row, column })) !== undefined;
      if (this.#isBox({ row, column })) {
        const keys = this.#choices.map((one) => this.#keyOf(one));
        if (isWhole(this.#choices)) this.#setChosen(withAll(this.values, keys));
      } else if (key && sort !== false && isOurs)
        this.#sortBy(key, nextSort(this.#sort, key, shiftKey));
      return;
    }
    const index = this.#page.start + row - 1;
    const rowKey = this.#keyOf(this.#all[index]);
    if (this.choose === "none" || !isRowKey(rowKey)) return;
    if (this.choose === "one") {
      if (!this.#chosen.has(rowKey) || this.values.length > 1) this.#setChosen([rowKey]);
      return;
    }
    const last = this.#all.findIndex((one) => this.#keyOf(one) === this.#from);
    // Not over rows that are still to come: the reader would think that they are chosen.
    const between = this.#all.slice(Math.min(last, index), Math.max(last, index) + 1);
    const isRange = shiftKey && this.#from !== undefined && last !== -1;
    if (isRange && isWhole(between)) this.#toggleRange(last, index, true);
    else this.#toggleRange(index, index, !this.#chosen.has(rowKey));
    this.#from = rowKey;
  }
  #toggleRange(from: number, to: number, on: boolean): void {
    const keys = this.#all.map((row) => this.#keyOf(row));
    this.#setChosen(withRange(this.values, keys, { from, to, on }));
  }
  #setChosen(values: readonly RowKey[]): void {
    this.values = values;
    // At once, so that a second press before the next rendering counts from here.
    this.#chosen = new Set(values);
    for (const type of ["input", "change"])
      this.dispatchEvent(new Event(type, { bubbles: true, composed: type === "input" }));
  }
  /** Sorts for the reader, unless the page stops it. */
  #sortBy(key: string, sort: Sort): void {
    const detail: GridSortDetail = { sort };
    if (!this.dispatchEvent(new CustomEvent("cuttle-sort", { detail, cancelable: true }))) return;
    const direction = sort[key];
    const now =
      direction === 1 ? this.ascendingLabel : direction ? this.descendingLabel : this.unsortedLabel;
    this.#status = `${this.#columns.find((one) => one.key === key)?.title}: ${now}`;
    this.#change(withSort(this.state, sort));
  }
  /** The widget in a cell. One instead of a checkbox is only a picture. */
  #widgetIn(place: Place): Element | undefined {
    if (this.#isBox(place)) return undefined;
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
  #moved(event: KeyboardEvent, place: Place): boolean {
    const { height, rowHeight } = this.#view();
    const next = placeAfter(event, place, {
      lastRow: this.#rows.length,
      lastColumn: this.#columns.length - 1,
      page: Math.max(1, Math.floor(height / (rowHeight || 1)) - 1),
      isRtl: this.matches(":dir(rtl)"),
    });
    if (next) this.#go(next.row, next.column);
    return next !== undefined;
  }
}
