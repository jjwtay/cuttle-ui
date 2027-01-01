/** The data tree: rows in rows from the data of the app, which also draws them. */
import { CuttleElement } from "../element.js";
import { focusableIn, focused, isFocusable } from "../focus.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { TreeKeys } from "../tree/keys.js";
import { treeBase } from "../tree/styles.js";
import type { TreeSize } from "../tree/tree-item.js";
import type { Widgets } from "../widget-tags.js";
import { hasFormFor, RowContents } from "./contents.js";
import type { RenderRow } from "./contents.js";
import { CuttleDataTreeItem } from "./data-tree-item.js";
import { indexOf, nearest, placesIn } from "./data.js";
import type { DataTreeData, DataTreeRow, RowIndex, RowPlace } from "./data.js";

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

/** What has the focus in the tree. */
interface Focus {
  /** The row that it is in. */
  readonly id: string;
  /** The row itself, or something in it or in its form. */
  readonly element: HTMLElement;
}

const isItem = (node: unknown): node is CuttleDataTreeItem => node instanceof CuttleDataTreeItem;
/** Puts rows in this order, and only moves those that are not in their place. */
const arrange = (parent: Element, items: readonly CuttleDataTreeItem[]): void => {
  const present = [...parent.children].filter(isItem);
  let next = 0;
  for (const item of items) {
    while (present[next] && present[next]?.parentElement !== parent) next += 1;
    if (present[next] === item) next += 1;
    else parent.insertBefore(item, present[next] ?? null);
  }
};

/**
 * A tree for a lot of data, which the app hands in. It never changes the data: it says what the
 * reader does, and the app hands in other data. For a short tree that is written in HTML, use
 * `<cuttle-tree>`.
 *
 * Part: `base`. The rows are `<cuttle-data-tree-item>` elements, with parts of their own.
 * Events: `cuttle-click` when the reader presses a row, which can be stopped, `input` and `change`
 * for another choice, and `cuttle-open` and `cuttle-close` when the reader opens or closes a row.
 * `detail.row` is its data.
 */
export class CuttleDataTree extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    value: {},
    size: { reflect: true, useDefault: true },
    guides: { type: Boolean, reflect: true },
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
  protected override readonly componentStyles = { base: treeBase, forcedColors: "" };

  #index: RowIndex = new Map();
  /** The rows that show, by their id. */
  readonly #items = new Map<string, CuttleDataTreeItem>();
  readonly #contents = new RowContents(
    () => this.requestUpdate(),
    (text) => this.#warn(text),
  );
  /** The one row that Tab goes to. */
  #stop = "";
  readonly #keys = new TreeKeys<CuttleDataTreeItem>({
    shown: () => this.#shown,
    toggle: (item, open) => this.#toggle(item.value, open),
    openAround: (item) => this.#openAround(item.value),
    goInto: (item) => this.#goInto(item),
    around: ({ parentElement }) => (isItem(parentElement) ? parentElement : undefined),
    press: (item, event) => this.#press(item.value, event),
  });

  constructor() {
    super();
    this.label = "";
    this.value = "";
    this.size = "medium";
    this.guides = false;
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
    this.#items.get(this.#stop)?.focus(options);
  }

  protected override render(): unknown {
    return html`<div
      part="base"
      role="tree"
      aria-label=${this.getAttribute("aria-label") ?? (this.label || nothing)}
    >
      <slot></slot>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const before = this.#index;
    if (changed.has("data")) {
      const { rows, repeated } = indexOf(this.data);
      this.#index = rows;
      if (repeated.length > 0)
        this.#warn(`Only the first row shows of those with the id "${repeated.join('", "')}".`);
    }
    const focus = this.#focus;
    this.#draw();
    if (focus) this.#keepFocus(focus, before);
    else this.#placeStop(before);
  }
  #warn(text: string): void {
    console.warn(`cuttle-data-tree: ${text}`);
  }

  /* Drawing */

  #canOpen(row: DataTreeRow): boolean {
    return (row.children ?? []).length > 0 || hasFormFor(this.editWidgets, row);
  }
  #draw(): void {
    const open = new Set(this.openRows);
    const levels: [Element | string, readonly RowPlace[]][] = [];
    const shown = new Set<string>();
    const look = (parent: DataTreeRow | undefined, list: DataTreeData): void => {
      const places = placesIn(this.#index, list, parent);
      levels.push([parent?.id ?? this, places]);
      for (const { row } of places) {
        shown.add(row.id);
        if (open.has(row.id)) look(row, row.children ?? []);
      }
    };
    look(undefined, this.data);
    // First, so that the others do not have to move.
    for (const [id, item] of this.#items) {
      if (shown.has(id)) continue;
      item.remove();
      this.#items.delete(id);
    }
    for (const [parent, places] of levels) {
      const element = typeof parent === "string" ? this.#items.get(parent) : parent;
      if (!element) continue;
      arrange(
        element,
        places.map((place) => this.#itemFor(place, open.has(place.row.id))),
      );
    }
  }
  #itemFor({ row, place, beside }: RowPlace, isOpen: boolean): CuttleDataTreeItem {
    let item = this.#items.get(row.id);
    if (!item) {
      item = document.createElement("cuttle-data-tree-item");
      item.tabIndex = -1;
      item.value = row.id;
      this.#items.set(row.id, item);
    }
    item.name = row.name;
    item.place = place + 1;
    item.beside = beside;
    item.canOpen = this.#canOpen(row);
    item.open = isOpen && item.canOpen;
    item.selected = row.id === this.value;
    item.size = this.size;
    item.guides = this.guides;
    this.#contents.draw(item, row, this);
    return item;
  }

  /* The focus */

  /** The rows that show, from top to bottom. */
  get #shown(): readonly CuttleDataTreeItem[] {
    return [...this.querySelectorAll("cuttle-data-tree-item")].filter((item) => this.#isOwn(item));
  }
  /** Not one of another tree, in a form. */
  #isOwn(item: CuttleDataTreeItem): boolean {
    return this.#items.get(item.value) === item;
  }
  #itemIn(path: readonly EventTarget[]): CuttleDataTreeItem | undefined {
    return path.filter(isItem).find((item) => this.#isOwn(item));
  }
  get #focus(): Focus | undefined {
    const { activeElement } = this.getRootNode() as Document | ShadowRoot;
    if (!activeElement || activeElement === this || !this.contains(activeElement)) return undefined;
    let item = activeElement.closest("cuttle-data-tree-item");
    while (item && !this.#isOwn(item))
      item = item.parentElement?.closest("cuttle-data-tree-item") ?? null;
    const element = focused();
    return item && element instanceof HTMLElement ? { id: item.value, element } : undefined;
  }
  /** Moving or removing a row takes the focus from it. */
  #keepFocus({ id, element }: Focus, before: RowIndex): void {
    if (focused() === element) return;
    if (element.isConnected) element.focus({ preventScroll: true });
    else this.#closest(id, before)?.focus();
  }
  #closest(id: string, index: RowIndex): CuttleDataTreeItem | undefined {
    const found = nearest(id, index, (one) => this.#items.has(one));
    return found === undefined ? this.#shown.at(-1) : this.#items.get(found);
  }
  /** At the chosen row, and otherwise where the reader was. */
  #placeStop(before: RowIndex = this.#index): void {
    const chosen = this.#index.has(this.value) ? this.#closest(this.value, this.#index) : undefined;
    const last = before.has(this.#stop) ? this.#closest(this.#stop, before) : undefined;
    this.#moveStop(chosen ?? last ?? this.#shown[0]);
  }
  #moveStop(item: CuttleDataTreeItem | undefined): void {
    const old = this.#items.get(this.#stop);
    if (old && old !== item) old.tabIndex = -1;
    this.#stop = item?.value ?? "";
    if (item) item.tabIndex = 0;
  }
  readonly #entered = (event: FocusEvent): void => {
    const item = this.#itemIn(event.composedPath());
    if (item) this.#moveStop(item);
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
  /** Only for rows with rows in them. Many forms at once help nobody. */
  #openAround(id: string): void {
    const parent = this.#index.get(id)?.parent;
    for (const row of parent ? (parent.children ?? []) : this.data)
      if ((row.children ?? []).length > 0) this.#toggle(row.id, true);
  }
  /** To the form under a row, or to the first row in it. */
  #goInto(item: CuttleDataTreeItem): void {
    const form = this.#contents.formOf(item);
    const [first] = form ? focusableIn(form) : [];
    (first ?? item.items[0])?.focus();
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
    const item = this.#itemIn(path);
    if (!item) return;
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
    const item = this.#itemIn(event.composedPath());
    if (!item) return;
    // A form has all keys for itself. Only Escape leaves it.
    if (event.target === item) this.#keys.pressed(item, event);
    else if (event.key === "Escape") {
      event.preventDefault();
      item.focus();
    }
  };
}
