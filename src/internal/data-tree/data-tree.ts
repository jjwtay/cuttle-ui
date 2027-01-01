/** The data tree: rows in rows from the data of the app, which also draws them. */
import { CuttleElement } from "../element.js";
import { fillIn } from "../fill-in.js";
import { focusableIn, focused, isFocusable } from "../focus.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import { TreeKeys } from "../tree/keys.js";
import { keepAt } from "../scrolling.js";
import type { TreeSize } from "../tree/tree-item.js";
import type { Widgets } from "../widget-tags.js";
import { hasFormFor, RowContents } from "./contents.js";
import type { RenderRow } from "./contents.js";
import type { CuttleDataTreeItem } from "./data-tree-item.js";
import type { CuttleDataTreePager } from "./data-tree-pager.js";
import { countOf, hasPages, indexOf, levelsOf, nearest } from "./data.js";
import type { DataTreeData, DataTreeRow, Level, RowIndex, RowPlace } from "./data.js";
import { DEFAULT_LABELS } from "./labels.js";
import type { DataTreeLabels } from "./labels.js";
import { requestsFor } from "./requests.js";
import type { OpenRequests } from "./requests.js";
import { reveal } from "./reveal.js";
import { isItem, isPager, isStop, TreeRows } from "./rows.js";
import type { Stop } from "./rows.js";
import { dataTreeBase } from "./styles.js";

/** What `cuttle-open` and `cuttle-close` of a data tree say. */
export interface DataTreeToggleDetail {
  /** The data of the row that opens or closes. */
  readonly row: DataTreeRow;
}

/** What `cuttle-click` of a data tree says. */
export interface DataTreeClickDetail {
  /** The data of the row. */
  readonly row: DataTreeRow;
  /** What the browser says, such as where it was, and whether Ctrl was held. */
  readonly event: MouseEvent | KeyboardEvent;
}

/** What `cuttle-page` of a data tree says. */
export interface DataTreePageDetail {
  /** The data of the row with the pages in it. There is none for those at the top. */
  readonly row: DataTreeRow | undefined;
  /** The new page, from 1. */
  readonly page: number;
  readonly pageSize: number;
}

/** What `cuttle-load` of a data tree says. */
export interface DataTreeLoadDetail {
  /** The data of the row with the missing rows in it. There is none for those at the top. */
  readonly row: DataTreeRow | undefined;
  /** The place of the first one that is missing, from 0. */
  readonly first: number;
  /** The place of the last one. */
  readonly last: number;
}

/** What has the focus in the tree. */
interface Focus {
  /** The row or the pager that it is in. */
  readonly stop: Stop;
  /** That itself, or something in it or in its form. */
  readonly element: HTMLElement;
}
/** How the reader went to another page. */
interface Turn {
  /** The id of the row with the pages in it. There is none for those at the top. */
  readonly parent: string | undefined;
  /** From a row on the page before, which is gone now. */
  readonly goesToRow: boolean;
}

const isBusy = (level: Level | undefined): boolean =>
  level?.places.some((place) => typeof place === "number") ?? false;
/** Without a size that makes sense, all rows show. */
const sizeOf = (size: unknown): number => Math.max(0, Math.trunc(Number(size)) || 0);

/**
 * A tree for a lot of data, which the app hands in. It never changes the data: it says what the
 * reader does, and the app hands in other data. For a short tree that is written in HTML, use
 * `<cuttle-tree>`.
 *
 * Part: `base`. The rows are `<cuttle-data-tree-item>` elements, and the pagers under them
 * `<cuttle-data-tree-pager>` elements, with parts of their own.
 * Events: `cuttle-click` when the reader presses a row, which can be stopped, `input` and `change`
 * for another choice, `cuttle-open` and `cuttle-close` when the reader opens or closes a row,
 * `cuttle-page` when the reader goes to another page, and `cuttle-load` when rows are missing.
 * `detail.row` is the data of the row.
 */
export class CuttleDataTree extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    value: {},
    size: { reflect: true, useDefault: true },
    guides: { type: Boolean, reflect: true },
    pageSize: { attribute: "page-size", type: Number },
    total: { type: Number },
    locale: {},
    labels: { attribute: false },
    data: { attribute: false },
    openRows: { attribute: false },
    rowWidgets: { attribute: false },
    editWidgets: { attribute: false },
    renderRow: { attribute: false },
  };

  /** Its name for a screen reader. */
  declare label: string;
  /** The id of the chosen row. Empty when there is none. */
  declare value: string;
  /** Default: `medium`. */
  declare size: TreeSize;
  /** Whether lines show the levels. */
  declare guides: boolean;
  /** How many rows of each parent show at once. With 0, all of them do. Default: 25. */
  declare pageSize: number;
  /** How many rows are at the top, when `data` does not have all of them yet. */
  declare total: number | undefined;
  /** The language of the numbers, such as `de`. Default: that of the page. */
  declare locale: string;
  /** The texts, for another language. What is missing stays in English. */
  declare labels: Partial<DataTreeLabels>;
  /** The rows. Hand in another list for a change, because the tree does not see one in it. */
  declare data: DataTreeData;
  /** The ids of the open rows. The reader changes it too. */
  declare openRows: readonly string[];
  /** The tag of a web component for each `kind`, which draws the row. It gets the data in `row`. */
  declare rowWidgets: Widgets;
  /** The tag of a form for each `kind`, which opens under the row. It gets the data in `row`. */
  declare editWidgets: Widgets;
  /** Draws a row with an element or a text. Without an answer, `rowWidgets` or the name is used. */
  declare renderRow: RenderRow | undefined;

  protected override readonly component = "data-tree";
  protected override readonly componentStyles = { base: dataTreeBase, forcedColors: "" };

  #index: RowIndex = new Map();
  /** What shows, by the id of the row that it is in. The top has no id. */
  #levels: ReadonlyMap<string | undefined, Level> = new Map();
  readonly #pages = new Map<string | undefined, number>();
  #requests: OpenRequests = new Map();
  #turn: Turn | undefined;
  readonly #contents = new RowContents(
    () => this.requestUpdate(),
    (text) => this.#warn(text),
  );
  readonly #rows = new TreeRows({
    host: this,
    fillItem: (item, place) => this.#fillItem(item, place),
    fillComing: (item) => Object.assign(item, { size: this.size, guides: this.guides }),
    fillPager: (pager, level) => this.#fillPager(pager, level),
  });
  /** The one that Tab goes to. */
  #stop: Stop | undefined;
  readonly #keys = new TreeKeys<Stop>({
    shown: () => this.#rows.shown,
    toggle: (stop, open) => isItem(stop) && this.#toggle(stop.value, open),
    openAround: (stop) => isItem(stop) && this.#openAround(stop.value),
    goInto: (stop) => isItem(stop) && this.#goInto(stop),
    around: ({ parentElement }) => (isItem(parentElement) ? parentElement : undefined),
    press: (stop, event) => {
      if (isPager(stop)) stop.isEditing = true;
      else this.#press(stop.value, event);
    },
  });
  /** The pagers are all as high as each other. */
  readonly #heights = new ResizeObserver(() => this.#measure());

  constructor() {
    super();
    this.label = "";
    this.value = "";
    this.size = "medium";
    this.guides = false;
    this.pageSize = 25;
    this.total = undefined;
    this.locale = "";
    this.labels = {};
    this.data = [];
    this.openRows = [];
    this.rowWidgets = {};
    this.editWidgets = {};
    this.renderRow = undefined;
    this.addEventListener("click", this.#clicked);
    this.addEventListener("keydown", this.#keyPressed);
    this.addEventListener("focusin", this.#entered);
    this.addEventListener("focusout", this.#left);
  }

  /** Focuses the chosen row, or the first one. */
  override focus(options?: FocusOptions): void {
    this.#stop?.focus(options);
  }
  /**
   * Opens what is around the row with this `id`, turns to its page, and puts it in view. With
   * `{ focus: true }`, it also gets the focus. The answer is a promise, with `false` when it is not
   * in `data`, which can be set just before.
   */
  async showRow(
    id: string,
    { focus = false }: { readonly focus?: boolean } = {},
  ): Promise<boolean> {
    // The app can have handed in the data just now.
    await this.updateComplete;
    const around: string[] = [];
    for (let at = this.#index.get(id); at; at = at.parent && this.#index.get(at.parent.id)) {
      if (this.#size) this.#pages.set(at.parent?.id, Math.floor(at.place / this.#size) + 1);
      if (at.parent) around.unshift(at.parent.id);
    }
    const closed = around.filter((one) => !this.openRows.includes(one));
    if (closed.length > 0) this.openRows = [...this.openRows, ...closed];
    this.requestUpdate();
    await this.#drawn();
    const item = this.#rows.item(id);
    if (!item) return false;
    reveal(item);
    if (focus) item.focus({ preventScroll: true });
    return true;
  }

  protected override render(): unknown {
    return html`<div
        part="base"
        role="tree"
        aria-label=${this.getAttribute("aria-label") ?? (this.label || nothing)}
      >
        <slot></slot>
      </div>
      <div class="status" role="status"></div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const before = this.#index;
    if (changed.has("data") || changed.has("total")) {
      const { rows, repeated } = indexOf(this.data, this.total);
      this.#index = rows;
      if (repeated.length > 0)
        this.#warn(`Only the first row shows of those with the id "${repeated.join('", "')}".`);
    }
    if (changed.has("pageSize")) this.#keepFirst(sizeOf(changed.get("pageSize")));
    const focus = this.#focus;
    this.#draw();
    const turn = this.#turn;
    this.#turn = undefined;
    if (turn?.goesToRow) this.#rows.firstIn(this.#elementOf(turn.parent))?.focus();
    else if (focus) this.#keepFocus(focus, before);
    else this.#placeStop(before);
    this.#ask(turn);
  }
  #warn(text: string): void {
    console.warn(`cuttle-data-tree: ${text}`);
  }
  /** Tells a screen reader. */
  #say(text: string): void {
    const status = this.shadowRoot?.querySelector(".status");
    if (status) status.textContent = text;
  }

  /* Drawing */

  get #size(): number {
    return sizeOf(this.pageSize);
  }
  get #base(): HTMLElement | null | undefined {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
  }
  #elementOf(parent: string | undefined): Element {
    return (parent === undefined ? undefined : this.#rows.item(parent)) ?? this;
  }
  #canOpen(row: DataTreeRow): boolean {
    return countOf(row.children, row.total) > 0 || hasFormFor(this.editWidgets, row);
  }
  #draw(): void {
    const levels = levelsOf({
      data: this.data,
      total: this.total,
      index: this.#index,
      open: new Set(this.openRows),
      pageSize: this.#size,
      pages: this.#pages,
    });
    this.#levels = new Map(levels.map((level) => [level.parent?.id, level]));
    this.#rows.draw(this.#levels);
    const top = this.#levels.get(undefined);
    this.#base?.toggleAttribute("data-paged", hasPages(top));
    if (this.#base) this.#base.ariaBusy = isBusy(top) ? "true" : null;
  }
  #fillItem(item: CuttleDataTreeItem, { beside, place, row }: RowPlace): void {
    const level = this.#levels.get(row.id);
    item.name = row.name;
    item.place = place + 1;
    item.beside = beside;
    item.canOpen = this.#canOpen(row);
    item.open = this.openRows.includes(row.id) && item.canOpen;
    item.selected = row.id === this.value;
    item.size = this.size;
    item.guides = this.guides;
    item.isBusy = isBusy(level);
    item.isPaged = hasPages(level);
    this.#contents.draw(item, row, this);
  }
  #fillPager(pager: CuttleDataTreePager, level: Level): void {
    const { count, page, parent } = level;
    const language = languageOf(this, this.locale);
    pager.size = this.size;
    pager.paging = {
      ...page,
      count,
      language,
      parent: parent?.id,
      name: this.#nameOf(level),
      labels: this.#labels,
      go: (to) => this.#goTo(parent?.id, to),
    };
    this.#heights.observe(pager);
  }
  /** Waits until the rows show their last changes. */
  async #drawn(): Promise<void> {
    await this.updateComplete;
    await this.#rows.drawn();
    this.#measure();
  }
  /** Pagers lie on each other at the bottom, and rows that are gone to stay above them. */
  #measure(): void {
    const pager = this.#rows.shown.find(isPager);
    const height = pager?.getBoundingClientRect().height;
    if (height) this.#base?.style.setProperty("--_pager", `${height}px`);
  }

  /* The pages */

  get #labels(): DataTreeLabels {
    return { ...DEFAULT_LABELS, ...this.labels };
  }
  /** What a screen reader hears of the rows in one parent. */
  #nameOf(level: Level): string {
    const { page, pages } = level.page;
    const name = level.parent?.name ?? this.getAttribute("aria-label") ?? this.label;
    const language = languageOf(this, this.locale);
    const at = hasPages(level) ? fillIn(this.#labels.pageOf, { page, pages }, language) : "";
    return [name, at].filter(Boolean).join(", ");
  }
  /** With another size, the first row of each page still shows. */
  #keepFirst(before: number): void {
    for (const [parent, page] of this.#pages)
      this.#pages.set(parent, this.#size ? Math.floor(((page - 1) * before) / this.#size) + 1 : 1);
  }
  /** Goes to a page, or the closest one that exists, and keeps the pager where it is. */
  #goTo(parent: string | undefined, to: number, goesToRow = false): void {
    const level = this.#levels.get(parent);
    const page = Math.min(level?.page.pages ?? 1, Math.max(1, to));
    if (!level || page === level.page.page) return;
    this.#pages.set(parent, page);
    this.#turn = { parent, goesToRow };
    this.requestUpdate();
    const pager = this.#rows.pager(parent);
    if (pager && !goesToRow) {
      const { top } = pager.getBoundingClientRect();
      void this.#drawn().then(() => pager.isConnected && keepAt(pager, top));
    }
    const detail: DataTreePageDetail = { row: level.parent, page, pageSize: this.#size };
    this.dispatchEvent(new CustomEvent("cuttle-page", { detail }));
  }
  /** Asks the app for the rows that are missing, and says where the reader is. */
  #ask(turn: Turn | undefined): void {
    const { ask, done, open } = requestsFor(this.#requests, [...this.#levels.values()]);
    this.#requests = open;
    const { loaded, loading } = this.#labels;
    const [coming, come] = [ask.at(-1)?.level, done.at(-1)];
    const turned = turn && this.#levels.get(turn.parent);
    if (coming) this.#say(`${this.#nameOf(coming)}: ${loading}`);
    else if (turned) this.#say(this.#nameOf(turned));
    else if (come) this.#say(`${this.#nameOf(come)}: ${loaded}`);
    for (const { first, last, level } of ask) {
      const detail: DataTreeLoadDetail = { row: level.parent, first, last };
      this.dispatchEvent(new CustomEvent("cuttle-load", { detail }));
    }
  }

  /* The focus */

  #stopIn(path: readonly EventTarget[]): Stop | undefined {
    return path.filter(isStop).find((stop) => this.#rows.isOwn(stop));
  }
  get #focus(): Focus | undefined {
    const { activeElement } = this.getRootNode() as Document | ShadowRoot;
    if (!activeElement || activeElement === this || !this.contains(activeElement)) return undefined;
    const stop = this.#rows.around(activeElement);
    const element = focused();
    return stop && element instanceof HTMLElement ? { stop, element } : undefined;
  }
  /** Moving or removing a row takes the focus from it. */
  #keepFocus({ element, stop }: Focus, before: RowIndex): void {
    if (focused() === element) return;
    if (element.isConnected) element.focus({ preventScroll: true });
    else this.#closest(stop, before)?.focus();
  }
  /** The row or the pager itself when it shows, or else what is closest to it. */
  #closest(stop: Stop, index: RowIndex): Stop | undefined {
    if (this.#rows.isOwn(stop)) return stop;
    const id = isPager(stop) ? stop.paging.parent : stop.value;
    const found = id === undefined ? id : nearest(id, index, (one) => !!this.#rows.item(one));
    return found === undefined ? this.#rows.shown.at(-1) : this.#rows.item(found);
  }
  /** The chosen row, or the closed one that it is in. There is none when it is on another page. */
  get #chosen(): Stop | undefined {
    for (
      let at = this.#index.get(this.value);
      at;
      at = at.parent && this.#index.get(at.parent.id)
    ) {
      const item = this.#rows.item(at.row.id);
      if (item) return item;
      if (!at.parent || this.#rows.item(at.parent.id)?.open) return undefined;
    }
    return undefined;
  }
  /** At the chosen row, and otherwise where the reader was. */
  #placeStop(before: RowIndex = this.#index): void {
    const last = this.#stop && this.#closest(this.#stop, before);
    this.#moveStop(this.#chosen ?? last ?? this.#rows.shown[0]);
  }
  #moveStop(stop: Stop | undefined): void {
    if (this.#stop && this.#stop !== stop) this.#stop.tabIndex = -1;
    this.#stop = stop;
    if (stop) stop.tabIndex = 0;
  }
  readonly #entered = (event: FocusEvent): void => {
    const stop = this.#stopIn(event.composedPath());
    if (stop) this.#moveStop(stop);
  };
  readonly #left = ({ relatedTarget }: FocusEvent): void => {
    if (relatedTarget instanceof Node && this.contains(relatedTarget)) return;
    // A row that goes to another place also loses the focus, and gets it back at once.
    queueMicrotask(() => {
      if (!this.matches(":focus-within")) this.#placeStop();
    });
  };

  /* The reader */

  #toggle(id: string, open: boolean): void {
    const row = this.#index.get(id)?.row;
    if (!row || !this.#canOpen(row) || this.openRows.includes(id) === open) return;
    this.openRows = open ? [...this.openRows, id] : this.openRows.filter((one) => one !== id);
    const detail: DataTreeToggleDetail = { row };
    this.dispatchEvent(new CustomEvent(open ? "cuttle-open" : "cuttle-close", { detail }));
  }
  /** Only for rows on this page with rows in them. Many forms at once help nobody. */
  #openAround(id: string): void {
    const level = this.#levels.get(this.#index.get(id)?.parent?.id);
    for (const place of level?.places ?? [])
      if (typeof place !== "number" && countOf(place.row.children, place.row.total) > 0)
        this.#toggle(place.row.id, true);
  }
  /** To the form under a row, or to the first row in it. */
  #goInto(item: CuttleDataTreeItem): void {
    const form = this.#contents.formOf(item);
    const [first] = form ? focusableIn(form) : [];
    (first ?? this.#rows.firstIn(item))?.focus();
  }
  /** Tells the app about it, and chooses the row unless the app stops that. */
  #press(id: string, event: MouseEvent | KeyboardEvent): void {
    const row = this.#index.get(id)?.row;
    if (!row) return;
    const detail: DataTreeClickDetail = { row, event };
    const click = new CustomEvent("cuttle-click", { detail, cancelable: true });
    if (!this.dispatchEvent(click) || this.value === id) return;
    this.value = id;
    for (const type of ["input", "change"])
      this.dispatchEvent(new Event(type, { bubbles: true, composed: type === "input" }));
  }

  readonly #clicked = (event: MouseEvent): void => {
    const path = event.composedPath();
    const item = this.#stopIn(path);
    // A pager has buttons of its own.
    if (!isItem(item)) return;
    const isIn = (part: string): boolean => {
      const element = item.shadowRoot?.querySelector(`[part="${part}"]`);
      return element ? path.includes(element) : false;
    };
    if (isIn("arrow")) this.#toggle(item.value, !item.open);
    // `click()` of a script starts at the row itself.
    else if (path[0] === item) this.#press(item.value, event);
    // Not in its form, and not on a button of the app.
    else if (
      isIn("row") &&
      !path.slice(0, path.indexOf(item)).some((one) => one instanceof Element && isFocusable(one))
    )
      this.#press(item.value, event);
  };
  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    const stop = this.#stopIn(event.composedPath());
    if (!stop) return;
    // A form has all keys for itself. Only Escape leaves it.
    if (event.target === stop) {
      if (this.#turnedBy(stop, event)) event.preventDefault();
      else this.#keys.pressed(stop, event);
    } else if (event.key === "Escape") {
      event.preventDefault();
      stop.focus();
    }
  };
  /** Page Up and Page Down turn the page around a row, and the arrows too on a pager. */
  #turnedBy(stop: Stop, { altKey, ctrlKey, key, metaKey }: KeyboardEvent): boolean {
    if (altKey || ctrlKey || metaKey) return false;
    const isRtl = getComputedStyle(stop).direction === "rtl";
    const [next, previous] = isRtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    const onPager = isPager(stop);
    const isNext = key === "PageDown" || (onPager && key === next);
    if (!isNext && key !== "PageUp" && !(onPager && key === previous)) return false;
    const pager = onPager ? stop : this.#pagerAround(stop);
    if (!pager) return false;
    const { page, parent } = pager.paging;
    this.#goTo(parent, page + (isNext ? 1 : -1), !onPager);
    return true;
  }
  /** That of the rows beside this one, or of those around them, and so on. */
  #pagerAround(stop: Stop): CuttleDataTreePager | undefined {
    let parent = stop.parentElement;
    while (isItem(parent) && !this.#rows.pager(parent.value)) parent = parent.parentElement;
    return this.#rows.pager(isItem(parent) ? parent.value : undefined);
  }
}
