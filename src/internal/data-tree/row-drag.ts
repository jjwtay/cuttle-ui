/**
 * Dragging a row of a data tree: above or below another one, or into it. Holding it over a closed
 * row opens that one, and holding it over a pager turns the page.
 */
import { eachFrame, edgeSpeed } from "../arrange.js";
import { isFocusable } from "../focus.js";
import { PointerDrag, STILL, STILL_FINGER } from "../pointer-drag.js";
import { scrollersOf } from "../scrolling.js";
import type { DataTreeRow, RowIndex } from "./data.js";
import type { CuttleDataTreeItem } from "./data-tree-item.js";
import type { CuttleDataTreePager } from "./data-tree-pager.js";
import { dropAt, opensAt } from "./drop.js";
import type { Drop } from "./drop.js";
import type { CanMove, Question } from "./moves.js";
import { pointIn } from "./point.js";
import type { Point } from "./point.js";
import { isItem, isPager } from "./rows.js";
import type { Stop, TreeRows } from "./rows.js";
import { canGo } from "./ways.js";

/** What it needs from the tree. */
interface RowDragOptions {
  readonly tree: HTMLElement & { readonly movable: boolean; readonly canMove: CanMove | undefined };
  readonly index: () => RowIndex;
  readonly rows: TreeRows;
  /** When all rows show their last changes. */
  readonly drawn: () => Promise<void>;
  readonly open: (id: string) => void;
  readonly turn: (parent: string | undefined, page: number) => void;
  readonly move: (id: string, into: DataTreeRow | undefined, place: number) => void;
  /** Says whether the row has a menu. */
  readonly openMenu: (id: string, point: Point) => boolean;
}
/** What the reader holds. */
interface Lifted {
  readonly id: string;
  readonly from: Point;
  readonly isFinger: boolean;
  /** A row that has to stay can still have a menu, which a finger opens. */
  readonly canMove: boolean;
}
/** What happens when the pointer stays over the same thing. */
interface Waiting {
  readonly key: string;
  readonly act: () => void;
}

/** How long it takes to open a row or to turn a page, in milliseconds. */
const WAIT = 700;
/** How long the pointer is near an edge before it scrolls. Less is only passing it. */
const SCROLL_AFTER = 300;
/** How far the name of the row is from the window, and from the pointer. A finger is over it. */
const ROOM = 8;
const BESIDE = { x: 14, y: 10 };
const ABOVE_FINGER = 24;

const partIn = (element: Element, part: string): HTMLElement | null | undefined =>
  element.shadowRoot?.querySelector<HTMLElement>(`[part~="${part}"]`);
const boxOf = (element: Element, part: string): DOMRect | undefined =>
  partIn(element, part)?.getBoundingClientRect();
const isOver = ({ x, y }: Point, { bottom, left, right, top }: DOMRect): boolean =>
  x >= left && x <= right && y >= top && y <= bottom;

/** Whether it stays at the bottom over its rows, because its own place is further down. */
const isOverRows = (pager: CuttleDataTreePager): boolean => {
  let before = pager.previousElementSibling;
  while (before && (!isItem(before) || before.hidden)) before = before.previousElementSibling;
  return !!before && before.getBoundingClientRect().bottom > pager.getBoundingClientRect().top + 1;
};

/** See the top of the file. */
export class RowDrag {
  readonly #options: RowDragOptions;
  readonly #pointer = new PointerDrag();
  #lifted: Lifted | undefined;
  #at: Point = { x: 0, y: 0 };
  #hasMoved = false;
  /** Where it would go now. */
  #drop: Drop | undefined;
  #waiting: Waiting | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** Since when the pointer is near an edge. */
  #nearSince: number | undefined;
  /** Only while it scrolls: the top of the pagers that were at the bottom when it started. */
  #scrolling: { readonly lowest: number } | undefined;
  /** Where the tree was with the last frame. */
  #top: number | undefined;
  /** What shows something about the drag. */
  #moving: CuttleDataTreeItem | undefined;
  #receiving: CuttleDataTreeItem | undefined;
  #pager: CuttleDataTreePager | undefined;
  #hasOpenedMenu = false;

  constructor(options: RowDragOptions) {
    this.#options = options;
  }

  /** For `touchmove` on the tree. */
  get touchMoved(): (event: Event) => void {
    return this.#pointer.touchMoved;
  }
  /** After a touch comes a press of a mouse, which would take the focus and close the menu. */
  readonly touchEnded = (event: Event): void => {
    if (this.#hasOpenedMenu && event.cancelable) event.preventDefault();
    this.#hasOpenedMenu = false;
  };
  stop(): void {
    this.#pointer.stop();
  }

  /** Waits for a drag after a press on a row. */
  pressed(event: PointerEvent, item: CuttleDataTreeItem): void {
    // Another finger does not end the drag.
    if (event.button !== 0 || this.#pointer.isOn) return;
    this.#hasOpenedMenu = false;
    const path = event.composedPath();
    const [row, arrow] = [partIn(item, "row"), partIn(item, "arrow")];
    const isOnRow = row ? path.includes(row) : false;
    // A button or a field in the row has the pointer for itself.
    const isBusy = path
      .slice(0, path.indexOf(item))
      .some((one) => one === arrow || (one instanceof Element && isFocusable(one)));
    const isFinger = event.pointerType === "touch";
    const canMove = this.#options.tree.movable && canGo(this.#question(item.value));
    if (!isOnRow || isBusy || !(canMove || (isFinger && item.hasMenu))) return;
    const from = { x: event.clientX, y: event.clientY };
    this.#pointer.begin(
      event,
      {
        start: () => this.#lift(item, { id: item.value, from, isFinger, canMove }),
        move: (x, y) => this.#follow({ x, y }),
        end: (isDropped) => this.#end(isDropped),
      },
      { holds: isFinger },
    );
  }

  #lift(item: CuttleDataTreeItem, lifted: Lifted): void {
    this.#lifted = lifted;
    this.#hasMoved = false;
    this.#nearSince = undefined;
    this.#scrolling = undefined;
    this.#at = lifted.from;
    if (!lifted.canMove) return;
    this.#options.rows.hold(item);
    const name = this.#name;
    if (name) {
      name.textContent = item.name;
      name.showPopover();
    }
    this.#follow(lifted.from);
    eachFrame(this.#step);
  }
  #follow(at: Point): void {
    const lifted = this.#lifted;
    if (!lifted) return;
    const { from, isFinger } = lifted;
    this.#at = at;
    this.#hasMoved ||= Math.hypot(at.x - from.x, at.y - from.y) > (isFinger ? STILL_FINGER : STILL);
    if (lifted.canMove) this.#aim();
  }
  /** When the tree has changed. The row can be gone, and something else can be under the pointer. */
  update(): void {
    const lifted = this.#lifted;
    if (!lifted?.canMove) return;
    if (!this.#options.index().has(lifted.id) || !this.#options.tree.movable) this.stop();
    else void this.#options.drawn().then(() => this.#aim());
  }

  /* With each frame */

  readonly #step = (time: number): boolean => {
    if (!this.#lifted) return false;
    if (this.#hasMoved) this.#scroll(time);
    // The reader can also scroll with a wheel. Something else is under the pointer then.
    const top = partIn(this.#options.tree, "base")?.getBoundingClientRect().top;
    if (top !== this.#top) {
      this.#top = top;
      this.#aim();
    }
    return true;
  };
  /**
   * Scrolls what the tree is in after the pointer has been near an edge of that for a moment. A pager
   * is for turning the page: the scrolling does not start on it, and starts above one that stays at
   * the bottom.
   */
  #scroll(time: number): void {
    const pagers = this.#options.rows.shown.filter(isPager).filter(isOverRows);
    const tops = pagers.map((pager) => pager.getBoundingClientRect().top);
    // While it scrolls, pagers leave the bottom and pass the pointer. That does not stop it.
    const { lowest = Infinity } = this.#scrolling ?? {};
    const isForPage = this.#pager && (!this.#scrolling || pagers.includes(this.#pager));
    const found = isForPage ? undefined : this.#edge(Math.min(lowest, ...tops));
    this.#nearSince = found && (this.#nearSince ?? performance.now());
    const isLong = performance.now() - (this.#nearSince ?? Infinity) >= SCROLL_AFTER;
    this.#scrolling = found && isLong ? { lowest: Math.min(lowest, ...tops) } : undefined;
    if (found && isLong) found.scroller.scrollTop += found.speed * time;
  }
  /** What can scroll by the edge that the pointer is near. Its bottom is not below `lowest`. */
  #edge(lowest: number): { readonly scroller: Element; readonly speed: number } | undefined {
    const base = partIn(this.#options.tree, "base");
    for (const scroller of base ? scrollersOf(base) : []) {
      const isPage = scroller === document.scrollingElement;
      const { bottom, left, right, top } = isPage
        ? new DOMRect(0, 0, innerWidth, innerHeight)
        : scroller.getBoundingClientRect();
      const speed = edgeSpeed(this.#at.y, top, Math.min(bottom, lowest));
      const rest = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
      const canScroll = speed < 0 ? scroller.scrollTop > 0 : speed > 0 && rest >= 1;
      if (canScroll && this.#at.x >= left && this.#at.x <= right) return { scroller, speed };
    }
    return undefined;
  }
  /** The time goes on while it is the same. */
  #wait(waiting: Waiting | undefined): void {
    if (waiting?.key === this.#waiting?.key) return;
    clearTimeout(this.#timer);
    this.#waiting = waiting;
    if (!waiting) return;
    this.#timer = setTimeout(() => {
      this.#waiting = undefined;
      waiting.act();
    }, WAIT);
  }

  /* Where it would go */

  /** A pager that stays in view lies over the others. */
  get #under(): Stop | undefined {
    const { rows, tree } = this.#options;
    const root = tree.getRootNode() as Document | ShadowRoot;
    const stop = rows.around(root.elementFromPoint(this.#at.x, this.#at.y));
    const box = stop && boxOf(stop, "row");
    // Not in the form under a row.
    return box && isOver(this.#at, box) ? stop : undefined;
  }
  #aim(): void {
    if (!this.#lifted) return;
    const stop = this.#under;
    this.#drop = undefined;
    if (this.#pager && this.#pager !== stop) this.#pager.over = undefined;
    this.#pager = isPager(stop) ? stop : undefined;
    if (isPager(stop)) this.#aimAtPager(stop);
    else if (isItem(stop)) this.#aimAtRow(this.#lifted.id, stop);
    else this.#wait(undefined);
    this.#show(stop);
  }
  /** One half of it is for the page before, and the other one for that after. */
  #aimAtPager(pager: CuttleDataTreePager): void {
    const { page, pages, parent } = pager.paging;
    const [previous, next] = [boxOf(pager, "previous"), boxOf(pager, "next")];
    if (!previous || !next) return;
    const isRightOf = this.#at.x > (previous.left + next.right) / 2;
    const isNext = next.left > previous.left ? isRightOf : !isRightOf;
    const to = page + (isNext ? 1 : -1);
    const canTurn = to >= 1 && to <= pages;
    const button = isNext ? "next" : "previous";
    pager.over = canTurn ? button : undefined;
    const act = (): void => this.#options.turn(parent, to);
    this.#wait(canTurn ? { key: `${button} ${to} ${parent ?? ""}`, act } : undefined);
  }
  #question(id: string): Question {
    const { index, tree } = this.#options;
    return { index: index(), id, canMove: tree.canMove };
  }
  #aimAtRow(id: string, item: CuttleDataTreeItem): void {
    const box = boxOf(item, "row");
    if (!box) return;
    const question = this.#question(id);
    const hasRows = [...item.children].some((one) => isItem(one) && !one.hidden);
    const pointed = {
      over: item.value,
      part: (this.#at.y - box.top) / box.height,
      isOpen: item.open && hasRows,
    };
    this.#drop = dropAt(question, pointed);
    const key = `open ${item.value}`;
    this.#wait(
      opensAt(question, pointed) ? { key, act: () => this.#options.open(item.value) } : undefined,
    );
  }

  /* What the reader sees */

  get #name(): HTMLElement | null | undefined {
    return partIn(this.#options.tree, "moving-name");
  }
  #mark(moving: CuttleDataTreeItem | undefined, receiving: CuttleDataTreeItem | undefined): void {
    if (this.#moving && this.#moving !== moving) this.#moving.isMoving = false;
    if (this.#receiving && this.#receiving !== receiving) this.#receiving.isReceiving = false;
    this.#moving = moving;
    this.#receiving = receiving;
    if (moving) moving.isMoving = true;
    if (receiving) receiving.isReceiving = true;
  }
  #show(stop: Stop | undefined): void {
    const { rows, tree } = this.#options;
    const [drop, lifted] = [this.#drop, this.#lifted];
    const isInside = drop?.side === "inside" && !drop.isSame;
    const over = isItem(stop) ? stop : undefined;
    this.#mark(lifted && rows.item(lifted.id), isInside ? over : undefined);
    partIn(tree, "base")?.toggleAttribute("data-dragging", lifted !== undefined);
    this.#showLine(over && drop?.side !== "inside" && !drop?.isSame ? over : undefined);
    const name = this.#name;
    if (!name || !lifted) return;
    name.part.toggle("moving-refused", !drop && !isPager(stop));
    const { height, width } = name.getBoundingClientRect();
    const { x, y } = lifted.isFinger
      ? { x: this.#at.x - width / 2, y: this.#at.y - height - ABOVE_FINGER }
      : { x: this.#at.x + BESIDE.x, y: this.#at.y + BESIDE.y };
    const left = Math.max(ROOM, Math.min(x, innerWidth - width - ROOM));
    name.style.translate = `${left}px ${Math.max(ROOM, y)}px`;
  }
  /** Above or below this row. It starts where the text of the rows beside it does. */
  #showLine(item: CuttleDataTreeItem | undefined): void {
    const { tree } = this.#options;
    const line = partIn(tree, "drop-line");
    const [row, arrow] = item ? [boxOf(item, "row"), boxOf(item, "arrow")] : [];
    if (!line) return;
    line.hidden = !this.#drop || !row;
    if (!item || !row || !arrow) return;
    const isRtl = getComputedStyle(item).direction === "rtl";
    const [left, right] = isRtl ? [row.left, arrow.left] : [arrow.right, row.right];
    // Under an open row that it cannot go into, it is below everything in that one.
    const bottom = item.open ? item.getBoundingClientRect().bottom : row.bottom;
    const { x, y } = pointIn(tree, {
      x: left,
      y: this.#drop?.side === "before" ? row.top : bottom,
    });
    Object.assign(line.style, { left: `${x}px`, top: `${y}px`, width: `${right - left}px` });
  }

  #end(isDropped: boolean): void {
    const lifted = this.#lifted;
    const drop = this.#drop;
    this.#lifted = undefined;
    this.#drop = undefined;
    this.#wait(undefined);
    if (this.#pager) this.#pager.over = undefined;
    this.#pager = undefined;
    this.#show(undefined);
    const name = this.#name;
    if (name?.matches(":popover-open")) name.hidePopover();
    const { move, openMenu, rows } = this.#options;
    rows.hold(undefined);
    if (!lifted || !isDropped) return;
    if (lifted.isFinger && !this.#hasMoved) this.#hasOpenedMenu = openMenu(lifted.id, this.#at);
    else if (drop) move(lifted.id, drop.into, drop.place);
  }
}
