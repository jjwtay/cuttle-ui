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
import type { CheckRules } from "../tree/checked.js";
import { changesBetween, checksOf, pressed } from "./checks.js";
import type { CheckLists, DataTreeChange, RowCheck } from "./checks.js";
import { hasFormFor, RowContents } from "./contents.js";
import type { RenderRow } from "./contents.js";
import type { CuttleDataTreeItem } from "./data-tree-item.js";
import type { CuttleDataTreePager } from "./data-tree-pager.js";
import { countOf, hasPages, indexOf, levelsOf, nearest, whereIs, whereIsParent } from "./data.js";
import type {
  DataTreeData,
  DataTreeParentDetail,
  DataTreeRow,
  DataTreeRowDetail,
  Level,
  RowIndex,
  RowPlace,
} from "./data.js";
import { TreeElements } from "./elements.js";
import type { DataTreeElements } from "./elements.js";
import { RowMenus, isMenuKey } from "./menus.js";
import type { MenuItems } from "./menus.js";
import { moveOf } from "./moves.js";
import type { CanMove, DataTreeMoveDetail } from "./moves.js";
import { DEFAULT_LABELS } from "./labels.js";
import type { DataTreeLabels } from "./labels.js";
import { requestsFor } from "./requests.js";
import type { OpenRequests } from "./requests.js";
import { reveal } from "./reveal.js";
import { RowDrag } from "./row-drag.js";
import { isItem, isPager, isStop, TreeRows } from "./rows.js";
import type { Stop } from "./rows.js";
import { dataTreeBase, dataTreeForcedColors } from "./styles.js";

/** What `cuttle-open` and `cuttle-close` of a data tree say: which row opens or closes. */
export type DataTreeToggleDetail<Row extends DataTreeRow = DataTreeRow> = DataTreeRowDetail<Row>;
/**
 * What `input` and `change` of a data tree say. The row is the one that the reader pressed. With
 * `multiple`, `checked` and `unchecked` have the result. Otherwise they are as the app has set them.
 */
export interface DataTreeChangeDetail<Row extends DataTreeRow = DataTreeRow>
  extends DataTreeRowDetail<Row>, CheckLists {
  /** Whether it is chosen or checked now. */
  readonly state: boolean;
  /** Every row in the data that changes by this, from top to bottom, with the row itself. */
  readonly changes: readonly DataTreeChange<Row>[];
}

/** What `cuttle-click` of a data tree says. */
export interface DataTreeClickDetail<
  Row extends DataTreeRow = DataTreeRow,
> extends DataTreeRowDetail<Row> {
  /** What the browser says, such as where it was, and whether Ctrl was held. */
  readonly event: MouseEvent | KeyboardEvent;
}

/** What `cuttle-page` of a data tree says. `row` is the one with the pages in it. */
export interface DataTreePageDetail<
  Row extends DataTreeRow = DataTreeRow,
> extends DataTreeParentDetail<Row> {
  /** The new page, from 1. */
  readonly page: number;
  readonly pageSize: number;
}

/** What `cuttle-load` of a data tree says. `row` is the one with the missing rows in it. */
export interface DataTreeLoadDetail<
  Row extends DataTreeRow = DataTreeRow,
> extends DataTreeParentDetail<Row> {
  /** The place of the first one that is missing, from 0. */
  readonly first: number;
  /** The place of the last one. */
  readonly last: number;
}

/** A row that the app has been asked to move. */
interface Moving {
  readonly id: string;
  /** The ids of its parent now, and of the one it goes to. The top has none. */
  readonly from: string | undefined;
  readonly to: string | undefined;
  /** Its place there. */
  readonly place: number;
  /** Whether it goes one place up or down. */
  readonly isStep: boolean;
  /** What had the focus then. */
  readonly stop: Stop | undefined;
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
/** What says which rows are checked. */
const CHECKED_BY = ["data", "checked", "unchecked", "multiple", "independent", "endsOnly"];
/** A checkbox is small, so what is right beside it counts too. */
const isOnCheckbox = (item: CuttleDataTreeItem, event: MouseEvent): boolean => {
  const box = item.shadowRoot?.querySelector('[part="checkbox"]');
  const row = item.shadowRoot?.querySelector('[part="row"]');
  if (!box || !row || !event.composedPath().includes(row)) return false;
  const { left, right } = box.getBoundingClientRect();
  return (
    event.composedPath().includes(box) || (event.clientX >= left - 6 && event.clientX <= right + 6)
  );
};
/** The places of the keys that move a row with Alt. */
const placeFor = (key: string, place: number): number | undefined =>
  new Map([
    ["ArrowUp", place - 1],
    ["ArrowDown", place + 1],
    ["Home", 0],
    ["End", Infinity],
  ]).get(key);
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
 * `detail` has the `row` of the app, the `parents` around it, and its `index` in the last one.
 */
export class CuttleDataTree extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    value: {},
    size: { reflect: true, useDefault: true },
    guides: { type: Boolean, reflect: true },
    multiple: { type: Boolean, reflect: true },
    independent: { type: Boolean, reflect: true },
    endsOnly: { type: Boolean, reflect: true, attribute: "ends-only" },
    checked: { attribute: false },
    unchecked: { attribute: false },
    movable: { type: Boolean, reflect: true },
    canMove: { attribute: false },
    menuItems: { attribute: false },
    pageSize: { attribute: "page-size", type: Number },
    total: { type: Number },
    locale: {},
    labels: { attribute: false },
    data: { attribute: false },
    openRows: { attribute: false },
    rowWidgets: { attribute: false },
    editWidgets: { attribute: false },
    renderRow: { attribute: false },
    elements: { attribute: false },
  };

  /** Its name for a screen reader. */
  declare label: string;
  /** The id of the chosen row. Empty when there is none. */
  declare value: string;
  /** Default: `medium`. */
  declare size: TreeSize;
  /** Whether lines show the levels. */
  declare guides: boolean;
  /** Whether several can be checked, with checkboxes. `value` is for one choice without it. */
  declare multiple: boolean;
  /** Whether a parent and the rows in it are checked apart from each other. */
  declare independent: boolean;
  /** Whether only rows without others in them can be chosen or checked. */
  declare endsOnly: boolean;
  /** The ids of the checked rows. That of a parent also counts for everything in it. */
  declare checked: readonly string[];
  /** The ids of rows in those that are not checked. Set it together with `checked`. */
  declare unchecked: readonly string[];
  /**
   * Whether the reader can move rows: by dragging, with a menu and with keys. The app gets
   * `cuttle-move`, and hands in other data.
   */
  declare movable: boolean;
  /**
   * Whether a row can go into another one, or to the top, where the second one is `undefined`. It is
   * asked about rows with `children` or `total`, which can be empty, because no others can have rows
   * in them. It is also asked about the parent that the row is in. Default: into all of them.
   */
  declare canMove: CanMove | undefined;
  /**
   * Gives what is in the menu of a row before the ways to move it: `<cuttle-menu-item>` elements.
   * The app gets `cuttle-select` for them. Rows that do not move can have a menu too.
   */
  declare menuItems: MenuItems | undefined;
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
  /**
   * The tag of a web component for each `kind`, which draws the row. It gets the data in `row`, and
   * in `info` whether it is checked and open, with functions to change that.
   */
  declare rowWidgets: Widgets;
  /** The tag of a form for each `kind`, which opens under the row. It gets `row` and `info` too. */
  declare editWidgets: Widgets;
  /** Draws a row with an element or a text. Without an answer, `rowWidgets` or the name is used. */
  declare renderRow: RenderRow | undefined;
  /** The tags of web components that it makes instead of ours, as `row` and `pager`. */
  declare elements: DataTreeElements;

  protected override readonly component = "data-tree";
  protected override readonly componentStyles = {
    base: dataTreeBase,
    forcedColors: dataTreeForcedColors,
  };

  #index: RowIndex = new Map();
  /** What shows, by the id of the row that it is in. The top has no id. */
  #levels: ReadonlyMap<string | undefined, Level> = new Map();
  readonly #pages = new Map<string | undefined, number>();
  /** What is known of each row, with `multiple`. */
  #checks: ReadonlyMap<string, RowCheck> = new Map();
  #requests: OpenRequests = new Map();
  #turn: Turn | undefined;
  /** What the app has been asked to do, until it has. */
  #moving: Moving | undefined;
  readonly #contents = new RowContents(
    () => this.requestUpdate(),
    (text) => this.#warn(text),
  );
  readonly #elements = new TreeElements(
    () => this.requestUpdate(),
    (text) => this.#warn(text),
  );
  readonly #rows = new TreeRows({
    host: this,
    fillItem: (item, place) => this.#fillItem(item, place),
    fillComing: (item, level) => this.#fillComing(item, level),
    fillPager: (pager, level) => this.#fillPager(pager, level),
  });
  readonly #menus = new RowMenus({
    tree: this,
    index: () => this.#index,
    labels: () => this.#labels,
    language: () => languageOf(this, this.locale),
    item: (id) => this.#rows.item(id),
    move: (id, into, place, isStep) => this.#move(id, into, place, isStep),
    focus: (id) => (this.#rows.item(id) ?? this.#stop)?.focus({ preventScroll: true }),
    warn: (text) => this.#warn(text),
  });
  readonly #drag = new RowDrag({
    tree: this,
    index: () => this.#index,
    rows: this.#rows,
    drawn: () => this.#drawn(),
    open: (id) => this.#toggle(id, true),
    turn: (parent, page) => this.#goTo(parent, page),
    move: (id, into, place) => this.#move(id, into, place, false),
    openMenu: (id, point) => this.#menus.open(id, point),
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
      // Enter and the mouse can do something else for the app. Space only checks.
      else if (this.multiple && event.key === " ") this.#choose(stop.value);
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
    this.multiple = false;
    this.independent = false;
    this.endsOnly = false;
    this.checked = [];
    this.unchecked = [];
    this.movable = false;
    this.canMove = undefined;
    this.menuItems = undefined;
    this.pageSize = 25;
    this.total = undefined;
    this.locale = "";
    this.labels = {};
    this.data = [];
    this.openRows = [];
    this.rowWidgets = {};
    this.editWidgets = {};
    this.renderRow = undefined;
    this.elements = {};
    this.addEventListener("click", this.#clicked);
    this.addEventListener("keydown", this.#keyPressed);
    this.addEventListener("contextmenu", this.#menuAsked);
    this.addEventListener("pointerdown", this.#held);
    this.addEventListener("touchend", this.#drag.touchEnded);
    this.addEventListener("focusin", this.#entered);
    this.addEventListener("focusout", this.#left);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#drag.stop();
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

  /**
   * Opens the menu of the row with this `id`, such as from a button beside the tree. The answer is a
   * promise, with `false` when the row does not show, or when there is nothing in its menu.
   */
  async showMenu(id: string): Promise<boolean> {
    await this.#drawn();
    return this.#menus.open(id);
  }

  protected override render(): unknown {
    return html`<div
        part="base"
        role="tree"
        ?data-movable=${this.movable}
        aria-label=${this.getAttribute("aria-label") ?? (this.label || nothing)}
        aria-multiselectable=${this.multiple ? "true" : nothing}
      >
        <slot></slot>
      </div>
      <div part="drop-line" hidden></div>
      <div part="moving-name" popover="manual" aria-hidden="true"></div>
      <div class="status" role="status"></div>
      <div class="menu"></div>`;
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
    if (CHECKED_BY.some((name) => changed.has(name))) this.#checks = this.#checksNow;
    const focus = this.#focus;
    const moved = this.#hasMoved();
    const page = moved?.isStep && focus?.stop === this.#rows.item(moved.id) && this.#follow(moved);
    this.#draw();
    const turn = this.#turn;
    this.#turn = undefined;
    const item = moved && this.#rows.item(moved.id);
    if (turn?.goesToRow) this.#rows.firstIn(this.#elementOf(turn.parent))?.focus();
    // A row that was dragged from another page. The reader can have gone somewhere else since then.
    else if (item && focus && moved.stop === focus.stop && item !== focus.stop)
      item.focus({ preventScroll: true });
    else if (focus) this.#keepFocus(focus, before);
    else this.#placeStop(before);
    this.#ask(turn);
    this.#listenToFingers(this.movable || this.menuItems !== undefined);
    if (this.movable || this.menuItems) void this.#menus.load();
    this.#menus.update();
    this.#drag.update();
    if (moved) this.#showMoved(moved);
    if (page) this.#sayPage(page.parent, page.page);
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
  get #rules(): CheckRules {
    return { independent: this.independent, endsOnly: this.endsOnly };
  }
  get #checksNow(): ReadonlyMap<string, RowCheck> {
    return this.multiple ? checksOf(this.data, this, this.#rules) : new Map();
  }
  /** A row that the reader only goes through to what is in it. */
  #isShut(row: DataTreeRow): boolean {
    return this.endsOnly && countOf(row.children, row.total) > 0;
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
    this.#rows.draw(this.#levels, this.#elements.tagsFor(this.elements));
    const top = this.#levels.get(undefined);
    this.#base?.toggleAttribute("data-paged", hasPages(top));
    if (this.#base) this.#base.ariaBusy = isBusy(top) ? "true" : null;
  }
  #fillItem(item: CuttleDataTreeItem, { beside, place, row }: RowPlace): void {
    const level = this.#levels.get(row.id);
    const state = this.#checks.get(row.id)?.state;
    item.name = row.name;
    item.place = place + 1;
    item.beside = beside;
    item.canOpen = this.#canOpen(row);
    item.open = this.openRows.includes(row.id) && item.canOpen;
    item.choice = this.#isShut(row) ? "none" : this.multiple ? "several" : "one";
    item.selected = this.multiple ? state === true : row.id === this.value;
    item.indeterminate = state === "mixed";
    item.disabled = row.disabled ?? false;
    item.size = this.size;
    item.guides = this.guides;
    item.isBusy = isBusy(level);
    item.isPaged = hasPages(level);
    const info = {
      checked: item.choice === "several" ? state : undefined,
      isChosen: !this.multiple && item.selected,
      isDisabled: item.disabled,
      isOpen: item.open,
      canOpen: item.canOpen,
      level: whereIs(this.#index, row.id)?.parents.length ?? 0,
      index: place,
      count: beside,
      language: languageOf(this, this.locale),
      choose: () => this.#choose(row.id),
      toggle: () => this.#toggle(row.id, !this.openRows.includes(row.id)),
    };
    this.#contents.draw(item, { row, info }, this);
    item.hasMenu = this.#menus.isFor(item, row.id);
  }
  /** It already has the checkbox that the row gets, so that nothing moves when it comes. */
  #fillComing(item: CuttleDataTreeItem, { parent }: Level): void {
    item.size = this.size;
    item.guides = this.guides;
    item.choice = this.multiple ? "several" : "one";
    item.selected = (parent && this.#checks.get(parent.id)?.rest) ?? false;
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
    this.#sayPage(level.parent, page);
  }
  #sayPage(parent: DataTreeRow | undefined, page: number): void {
    const detail: DataTreePageDetail = {
      ...whereIsParent(this.#index, parent),
      page,
      pageSize: this.#size,
    };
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
      const detail: DataTreeLoadDetail = {
        ...whereIsParent(this.#index, level.parent),
        first,
        last,
      };
      this.dispatchEvent(new CustomEvent("cuttle-load", { detail }));
    }
  }

  /* Moving */

  /** Asks the app to put a row somewhere else. `place` is that afterwards, from 0. */
  #move(id: string, into: DataTreeRow | undefined, place: number, isStep: boolean): void {
    const { canMove, checked, data, multiple, total, unchecked } = this;
    const index = this.#index;
    const detail: DataTreeMoveDetail | undefined = moveOf({
      data,
      total,
      index,
      id,
      into,
      place,
      canMove,
      checks: multiple ? { lists: this, rules: this.#rules } : undefined,
    });
    if (!detail) return;
    const from = index.get(id)?.parent?.id;
    const stop = this.#focus?.stop;
    this.#moving = { id, from, to: into?.id, place: detail.index, isStep, stop };
    // These say the same as before for the data that is here now.
    if (multiple) Object.assign(this, { checked: detail.checked, unchecked: detail.unchecked });
    if (this.dispatchEvent(new CustomEvent("cuttle-move", { detail, cancelable: true }))) return;
    this.#moving = undefined;
    if (multiple && this.checked === detail.checked) Object.assign(this, { checked, unchecked });
  }
  /** What the app has moved now. Something else can have changed before that. */
  #hasMoved(): Moving | undefined {
    const moving = this.#moving;
    const now = moving && this.#index.get(moving.id);
    const parent = now?.parent?.id;
    const isThere = parent === moving?.to && now?.place === moving?.place;
    if (now && !isThere && parent === moving?.from) return undefined;
    this.#moving = undefined;
    return now && moving;
  }
  /** One step takes the reader along to the page before or after. */
  #follow({
    id,
  }: Moving): { readonly parent: DataTreeRow | undefined; readonly page: number } | undefined {
    const { parent, place = 0 } = this.#index.get(id) ?? {};
    const page = this.#size ? Math.floor(place / this.#size) + 1 : 1;
    if (page === (this.#levels.get(parent?.id)?.page.page ?? 1)) return undefined;
    this.#pages.set(parent?.id, page);
    return { parent, page };
  }
  #showMoved({ from, id, isStep }: Moving): void {
    const now = this.#index.get(id);
    if (!now) return;
    const { moved, movedInto, topLevel } = this.#labels;
    const values = {
      name: now.row.name,
      place: now.place + 1,
      count: now.beside,
      parent: now.parent?.name ?? topLevel,
    };
    const text = now.parent?.id === from ? moved : movedInto;
    this.#say(fillIn(text, values, languageOf(this, this.locale)));
    const item = this.#rows.item(id);
    if (item) void this.#drawn().then(() => reveal(item, isStep ? "nearest" : "center"));
  }
  /** Alt with an arrow, Home or End. At the end of the rows it does nothing, and the browser neither. */
  #movedBy(stop: Stop, { altKey, ctrlKey, key, metaKey }: KeyboardEvent): boolean {
    if (!this.movable || !altKey || ctrlKey || metaKey || !isItem(stop)) return false;
    const found = this.#index.get(stop.value);
    const place = placeFor(key, found?.place ?? 0);
    if (!found || place === undefined) return false;
    this.#move(stop.value, found.parent, place, key.startsWith("Arrow"));
    return true;
  }

  /* The mouse and a finger */

  readonly #held = (event: PointerEvent): void => {
    const item = this.#stopIn(event.composedPath());
    if (!event.defaultPrevented && isItem(item)) this.#drag.pressed(event, item);
  };
  /** Scrolling waits for this, so a tree without anything to hold does not listen. */
  #listenToFingers(isOn: boolean): void {
    const { touchMoved } = this.#drag;
    if (isOn) this.addEventListener("touchmove", touchMoved, { passive: false });
    else this.removeEventListener("touchmove", touchMoved);
  }

  /* The menu */

  readonly #menuAsked = (event: MouseEvent): void => {
    const item = this.#stopIn(event.composedPath());
    if (!event.defaultPrevented && isItem(item)) this.#menus.asked(event, item);
  };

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
    // A row that the reader holds is still in the page when it does not show any longer.
    const { isConnected } = element;
    const isHere = isConnected && this.#rows.isOwn(stop);
    if (isHere && focused() === element) return;
    const target = isHere ? element : this.#closest(stop, before);
    const focus = (): void => target?.focus({ preventScroll: isConnected });
    focus();
    if (!target || target.matches(":focus-within")) return;
    // Nothing in a new row can have the focus before that shows.
    void this.#drawn().then(() => {
      if (document.activeElement === document.body) focus();
    });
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
    if (this.multiple) return this.#rows.shown.find((stop) => isItem(stop) && stop.selected);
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
    const detail: DataTreeToggleDetail | undefined = whereIs(this.#index, id);
    if (!detail || !this.#canOpen(detail.row) || this.openRows.includes(id) === open) return;
    this.openRows = open ? [...this.openRows, id] : this.openRows.filter((one) => one !== id);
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
    const where = whereIs(this.#index, id);
    if (!where || where.row.disabled) return;
    const detail: DataTreeClickDetail = { ...where, event };
    const click = new CustomEvent("cuttle-click", { detail, cancelable: true });
    if (this.dispatchEvent(click)) this.#choose(id);
  }
  /** Chooses or checks a row, or opens it when only ends can be chosen. */
  #choose(id: string): void {
    const where = whereIs(this.#index, id);
    if (!where || where.row.disabled) return;
    if (this.#isShut(where.row)) this.#toggle(id, !this.openRows.includes(id));
    else if (this.multiple) this.#check(where);
    else if (this.value !== id) {
      const before = this.#index.get(this.value)?.row;
      this.value = id;
      const changes = [
        ...(before ? [{ row: before, state: false }] : []),
        { row: where.row, state: true },
      ];
      this.#tell(where, true, changes);
    }
  }
  #check(where: DataTreeRowDetail): void {
    const before = this.#checks;
    Object.assign(this, pressed(this.data, this, where.row.id, this.#rules));
    // At once, so that a second press before the next drawing does not count twice.
    this.#checks = this.#checksNow;
    const changes = changesBetween(before, this.#checks, this.#index);
    const state = this.#checks.get(where.row.id)?.state === true;
    this.#tell(where, state, changes);
  }
  /** As the events of a browser, which say nothing by themselves. */
  #tell(where: DataTreeRowDetail, state: boolean, changes: readonly DataTreeChange[]): void {
    const { checked, unchecked } = this;
    const detail: DataTreeChangeDetail = { ...where, state, changes, checked, unchecked };
    for (const type of ["input", "change"])
      this.dispatchEvent(
        new CustomEvent(type, { detail, bubbles: true, composed: type === "input" }),
      );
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
    else if (isIn("more")) this.#menus.openAtButton(item);
    else if (isOnCheckbox(item, event)) this.#choose(item.value);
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
      const asksForMenu = isItem(stop) && isMenuKey(event) && this.#menus.open(stop.value);
      if (asksForMenu || this.#movedBy(stop, event) || this.#turnedBy(stop, event))
        event.preventDefault();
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
