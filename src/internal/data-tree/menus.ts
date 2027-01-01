/** Which rows of a data tree have a menu, and when it opens. What it looks like loads later. */
import { whereIs } from "./data.js";
import type { DataTreeData, DataTreeRow, DataTreeRowDetail, RowIndex } from "./data.js";
import type { CuttleDataTreeItem } from "./data-tree-item.js";
import type { DataTreeLabels } from "./labels.js";
import type { CanMove } from "./moves.js";
import type { DataTreeRowInfo } from "./row-info.js";
import type { RowMenu, RowMenuInfo } from "./row-menu.js";
import { canGo, waysFor } from "./ways.js";

/** What `cuttle-select` of a data tree says: an item of the app in the menu of a row is chosen. */
export interface DataTreeSelectDetail extends DataTreeRowDetail {
  /** That of the item. */
  readonly value: string;
  /** For an item that can be checked. */
  readonly checked: boolean | undefined;
}
/** Gives what an app adds to the menu of a row, such as `<cuttle-menu-item>` elements. */
export type MenuItems = (row: DataTreeRow, info: DataTreeRowInfo) => readonly Element[];

/** A point of the window. */
export interface Point {
  readonly x: number;
  readonly y: number;
}
/** What it needs from the tree. */
interface MenusOptions {
  readonly tree: HTMLElement & {
    readonly data: DataTreeData;
    readonly movable: boolean;
    readonly canMove: CanMove | undefined;
    readonly menuItems: MenuItems | undefined;
  };
  readonly index: () => RowIndex;
  readonly labels: () => DataTreeLabels;
  readonly language: () => string;
  readonly item: (id: string) => CuttleDataTreeItem | undefined;
  readonly move: (
    id: string,
    into: DataTreeRow | undefined,
    place: number,
    isStep: boolean,
  ) => void;
  /** Gives the focus to this row, or to what is closest when it is gone. */
  readonly focus: (id: string) => void;
  readonly warn: (text: string) => void;
}
/** The row whose menu is open, or a question of it. */
interface Opened {
  readonly id: string;
  readonly item: CuttleDataTreeItem;
  readonly own: readonly Element[];
}
/** Whether an app had items for a row, and what it was asked with. */
interface Asked {
  readonly row: DataTreeRow | undefined;
  readonly info: DataTreeRowInfo | undefined;
  readonly menuItems: MenuItems;
  readonly has: boolean;
}

const FIELDS = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";
/** The key for a menu, Shift+F10, and Alt+Enter, because a Mac does not have the first two. */
export const isMenuKey = ({ altKey, ctrlKey, key, metaKey, shiftKey }: KeyboardEvent): boolean =>
  !ctrlKey &&
  !metaKey &&
  (key === "ContextMenu" || (key === "F10" && shiftKey) || (key === "Enter" && altKey));

const boxOf = (item: Element, part: string): DOMRect | undefined =>
  item.shadowRoot?.querySelector(`[part="${part}"]`)?.getBoundingClientRect();

export class RowMenus {
  readonly #options: MenusOptions;
  #menu: Promise<RowMenu | undefined> | undefined;
  #opened: Opened | undefined;
  readonly #asked = new WeakMap<CuttleDataTreeItem, Asked>();

  constructor(options: MenusOptions) {
    this.#options = options;
  }

  /** Whether there is something in the menu of this row. */
  isFor(item: CuttleDataTreeItem, id: string): boolean {
    const { canMove, menuItems, movable } = this.#options.tree;
    return (
      (menuItems !== undefined && this.#hasOwn(item, menuItems)) ||
      (movable && canGo({ index: this.#options.index(), id, canMove }))
    );
  }
  /** An app makes elements for the answer, so it is only asked again about what is new. */
  #hasOwn(item: CuttleDataTreeItem, menuItems: MenuItems): boolean {
    const { info, row } = item;
    const last = this.#asked.get(item);
    if (last?.row === row && last?.info === info && last?.menuItems === menuItems) return last.has;
    const has = row !== undefined && info !== undefined && menuItems(row, info).length > 0;
    this.#asked.set(item, { row, info, menuItems, has });
    return has;
  }

  /** At this point of the window, or else under the name of the row. Whether there is a menu. */
  open(id: string, point?: Point): boolean {
    const { focus, item: itemOf, tree } = this.#options;
    const item = itemOf(id);
    if (!item?.row || !item.info) return false;
    const own = tree.menuItems?.(item.row, item.info) ?? [];
    const opened = { id, item, own };
    const info = this.#infoFor(opened);
    if (!info) return false;
    focus(id);
    // The app can ask for a row that is scrolled away.
    if (!point)
      item.shadowRoot?.querySelector('[part="row"]')?.scrollIntoView({ block: "nearest" });
    const { x, y } = point ?? {
      x: boxOf(item, "text")?.left ?? 0,
      y: boxOf(item, "row")?.bottom ?? 0,
    };
    const box = tree.getBoundingClientRect();
    const at = {
      x: x - box.left - tree.clientLeft + tree.scrollLeft,
      y: y - box.top - tree.clientTop + tree.scrollTop,
    };
    this.#mark(opened);
    void this.load().then((menu) => {
      if (this.#opened === opened) void menu?.show(info, at);
    });
    return true;
  }
  /** Loads it before the reader asks for it. */
  async load(): Promise<RowMenu | undefined> {
    this.#menu ??= this.#load();
    return this.#menu;
  }
  async #load(): Promise<RowMenu | undefined> {
    const { tree, warn } = this.#options;
    try {
      const { RowMenu: Menu } = await import("./row-menu.js");
      const container = tree.shadowRoot?.querySelector<HTMLElement>(".menu");
      return container ? new Menu(container) : undefined;
    } catch (error) {
      warn(`The menu did not load: ${String(error)}`);
      return undefined;
    }
  }
  /** When the tree has changed while it is open. The row can have another place, or be gone. */
  update(): void {
    const opened = this.#opened;
    if (!opened) return;
    const info = this.#infoFor(opened);
    void this.load().then((menu) => (info ? menu?.update(info) : menu?.close()));
  }

  #mark(opened: Opened | undefined): void {
    if (this.#opened) this.#opened.item.isActive = false;
    this.#opened = opened;
    if (opened) opened.item.isActive = true;
  }
  /** Nothing when the row does not show any more, or has nothing in its menu. */
  #infoFor({ id, item, own }: Opened): RowMenuInfo | undefined {
    const { focus, index, item: itemOf, labels, language, move, tree } = this.#options;
    const where = whereIs(index(), id);
    if (!where || itemOf(id) !== item) return undefined;
    const question = { index: index(), id, canMove: tree.canMove };
    const ways = tree.movable ? waysFor(tree.data, question, labels().topLevel) : undefined;
    if (own.length === 0 && !ways) return undefined;
    return {
      row: where.row,
      own,
      ways,
      labels: labels(),
      language: language(),
      move: (place, isStep) => move(id, where.parents.at(-1), place, isStep),
      moveInto: (folder) => move(id, index().get(folder)?.row, 0, false),
      choose: (event) => {
        const { checked, value } = event.detail;
        const detail: DataTreeSelectDetail = { ...where, value, checked };
        const select = new CustomEvent("cuttle-select", { detail, cancelable: true });
        if (!tree.dispatchEvent(select)) event.preventDefault();
      },
      closed: (hasFocus) => {
        this.#mark(undefined);
        if (hasFocus) focus(id);
      },
      asks: () => this.#mark({ id, item, own }),
    };
  }

  /** For a right click, a finger that stays down, or a key, on an item of the tree. */
  asked(event: MouseEvent, item: CuttleDataTreeItem): void {
    const path = event.composedPath();
    const row = item.shadowRoot?.querySelector('[part="row"]');
    const inItem = path.slice(0, path.indexOf(item));
    // Not in its form. A field has a menu of the browser, such as for pasting.
    const isOnRow = inItem.length === 0 || (row && path.includes(row));
    if (!isOnRow || inItem.some((one) => one instanceof Element && one.matches(FIELDS))) return;
    const isKey = event.button !== 2 && !event.ctrlKey && !Reflect.get(event, "pointerType");
    const point = isKey ? undefined : { x: event.clientX, y: event.clientY };
    if (this.open(item.value, point)) event.preventDefault();
  }
  /** For the button of a row. */
  openAtButton(item: CuttleDataTreeItem): void {
    const box = boxOf(item, "more");
    this.open(item.value, box && { x: box.left, y: box.bottom });
  }
}
