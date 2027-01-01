/** The elements of a data tree: one for each row that shows, and for each pager. */
import { CuttleDataTreeItem } from "./data-tree-item.js";
import { CuttleDataTreePager } from "./data-tree-pager.js";
import { hasPages } from "./data.js";
import type { Level, RowPlace } from "./data.js";
import { OUR_TAGS } from "./elements.js";
import type { ElementTags } from "./elements.js";

/** What the reader can go to. */
export type Stop = CuttleDataTreeItem | CuttleDataTreePager;

export const isItem = (node: unknown): node is CuttleDataTreeItem =>
  node instanceof CuttleDataTreeItem;
export const isPager = (node: unknown): node is CuttleDataTreePager =>
  node instanceof CuttleDataTreePager;
export const isStop = (node: unknown): node is Stop => isItem(node) || isPager(node);

/** An element with this tag, or ours when that of the app cannot be made. */
const newItem = (tag: string): CuttleDataTreeItem => {
  const item = document.createElement(tag);
  return isItem(item) ? item : document.createElement("cuttle-data-tree-item");
};
const newPager = (tag: string): CuttleDataTreePager => {
  const pager = document.createElement(tag);
  return isPager(pager) ? pager : document.createElement("cuttle-data-tree-pager");
};

const stopAfter = (stop: Element | undefined): Stop | undefined => {
  let next = stop?.nextElementSibling;
  while (next && !isStop(next)) next = next.nextElementSibling;
  return next ?? undefined;
};
/** Puts elements in this order, and only moves those that are not in their place. */
const arrange = (parent: Element, stops: readonly Stop[]): void => {
  /** The first one that is not in this order yet. */
  let at = [...parent.children].find(isStop);
  for (const stop of stops) {
    // One that goes further down is in the way of all others. Its own turn comes later.
    if (at !== stop && stopAfter(at) === stop) at = stop;
    if (at === stop) at = stopAfter(stop);
    else parent.insertBefore(stop, at ?? null);
  }
};

/** What the tree puts in the elements. */
export interface RowsOptions {
  /** The tree. */
  readonly host: HTMLElement;
  readonly fillItem: (item: CuttleDataTreeItem, place: RowPlace) => void;
  /** For a row that is still to come. */
  readonly fillComing: (item: CuttleDataTreeItem, level: Level) => void;
  readonly fillPager: (pager: CuttleDataTreePager, level: Level) => void;
}

/** Makes the elements, keeps each for as long as it shows, and puts them in their place. */
export class TreeRows {
  readonly #options: RowsOptions;
  readonly #items = new Map<string, CuttleDataTreeItem>();
  /** By the id of the row that they are in. The top has no id. */
  readonly #pagers = new Map<string | undefined, CuttleDataTreePager>();
  readonly #coming = new Map<string | undefined, CuttleDataTreeItem[]>();
  /** The one that the reader drags, and those around it. */
  #held: readonly CuttleDataTreeItem[] = [];
  /** Those of them that do not show any longer, by their id. */
  readonly #hidden = new Map<string, CuttleDataTreeItem>();
  #tags: ElementTags = OUR_TAGS;

  constructor(options: RowsOptions) {
    this.#options = options;
  }

  /** The row with this id, when it shows. */
  item(id: string): CuttleDataTreeItem | undefined {
    return this.#items.get(id);
  }
  pager(parent: string | undefined): CuttleDataTreePager | undefined {
    return this.#pagers.get(parent);
  }
  /** Not one of another tree, in a form, and not one that is still to come. */
  isOwn(stop: Stop): boolean {
    return stop === (isPager(stop) ? this.pager(stop.paging.parent) : this.item(stop.value));
  }
  /** What the reader can go to, from top to bottom. */
  get shown(): readonly Stop[] {
    return this.#stopsUnder(this.#options.host);
  }
  #ownIn(parent: Element): readonly Stop[] {
    return [...parent.children].filter(isStop).filter((one) => this.isOwn(one));
  }
  #stopsUnder(parent: Element): readonly Stop[] {
    return this.#ownIn(parent).flatMap((stop) => [stop, ...this.#stopsUnder(stop)]);
  }
  /** The first of those directly in a row, or in the tree. */
  firstIn(parent: Element): Stop | undefined {
    return this.#ownIn(parent)[0];
  }
  /** What has an element, or the one around it, and so on. */
  around(element: Element | null): Stop | undefined {
    for (let at = element; at; at = at.parentElement) if (isStop(at) && this.isOwn(at)) return at;
    return undefined;
  }
  /**
   * Keeps this one in the page for as long as the reader holds it, also when it does not show any
   * longer: a finger has to keep what it came down on. Without an item, the reader has let go.
   */
  hold(item: CuttleDataTreeItem | undefined): void {
    this.#held = [];
    for (let at: Element | null = item ?? null; isItem(at); at = at.parentElement)
      this.#held = [...this.#held, at];
    if (item) return;
    for (const one of this.#hidden.values()) one.remove();
    this.#hidden.clear();
  }
  #leave(id: string, item: CuttleDataTreeItem): void {
    this.#items.delete(id);
    if (!this.#held.includes(item)) {
      item.remove();
      return;
    }
    item.hidden = true;
    this.#hidden.set(id, item);
  }
  #comesBack(id: string): CuttleDataTreeItem | undefined {
    const item = this.#hidden.get(id);
    if (!item) return undefined;
    this.#hidden.delete(id);
    this.#items.set(id, item);
    item.hidden = false;
    return item;
  }

  /** Waits until all of them show their last changes. */
  async drawn(): Promise<void> {
    const all = [...this.#items.values(), ...this.#pagers.values(), ...this.#coming.values()];
    await Promise.all(all.flat().map(({ updateComplete }) => updateComplete));
  }

  /** With other tags, all of those elements are new. */
  #use(tags: ElementTags): void {
    if (tags.row !== this.#tags.row) {
      const all = [this.#items, this.#hidden, this.#coming].flatMap((map) => [...map.values()]);
      for (const item of all.flat()) item.remove();
      this.#items.clear();
      this.#hidden.clear();
      this.#coming.clear();
    }
    if (tags.pager !== this.#tags.pager) {
      for (const pager of this.#pagers.values()) pager.remove();
      this.#pagers.clear();
    }
    this.#tags = tags;
  }
  /** An outer level comes before those in it. */
  draw(levels: ReadonlyMap<string | undefined, Level>, tags: ElementTags): void {
    this.#use(tags);
    const places = [...levels.values()].flatMap((level) => level.places);
    const shown = new Set(places.map((one) => (typeof one === "number" ? undefined : one.row.id)));
    // First, so that the others do not have to move.
    for (const [id, item] of this.#items) if (!shown.has(id)) this.#leave(id, item);
    for (const [parent, pager] of this.#pagers) {
      if (hasPages(levels.get(parent))) continue;
      pager.remove();
      this.#pagers.delete(parent);
    }
    for (const [parent, coming] of this.#coming) {
      const count = levels.get(parent)?.places.filter((one) => typeof one === "number").length ?? 0;
      for (const item of coming.splice(count)) item.remove();
      if (count === 0) this.#coming.delete(parent);
    }
    for (const [parent, level] of levels) {
      const element = parent === undefined ? this.#options.host : this.item(parent);
      if (element) arrange(element, this.#stopsOf(parent, level));
    }
  }
  #stopsOf(parent: string | undefined, level: Level): readonly Stop[] {
    const coming = this.#coming.get(parent) ?? [];
    let used = 0;
    const stops: Stop[] = level.places.map((place) => {
      if (typeof place !== "number") return this.#itemFor(place);
      const item = (coming[used] ??= this.#newComing());
      used += 1;
      this.#options.fillComing(item, level);
      return item;
    });
    if (used > 0) this.#coming.set(parent, coming);
    return hasPages(level) ? [...stops, this.#pagerFor(parent, level)] : stops;
  }
  #itemFor(place: RowPlace): CuttleDataTreeItem {
    const { id } = place.row;
    let item = this.item(id) ?? this.#comesBack(id);
    if (!item) {
      item = newItem(this.#tags.row);
      item.tabIndex = -1;
      item.value = id;
      this.#items.set(id, item);
    }
    this.#options.fillItem(item, place);
    return item;
  }
  /** A reader hears that the rows are coming, and not each of them. */
  #newComing(): CuttleDataTreeItem {
    const item = newItem(this.#tags.row);
    item.isComing = true;
    item.setAttribute("aria-hidden", "true");
    return item;
  }
  #pagerFor(parent: string | undefined, level: Level): CuttleDataTreePager {
    let pager = this.pager(parent);
    if (!pager) {
      pager = newPager(this.#tags.pager);
      pager.tabIndex = -1;
      if (parent !== undefined) pager.slot = "items";
      this.#pagers.set(parent, pager);
    }
    this.#options.fillPager(pager, level);
    return pager;
  }
}
