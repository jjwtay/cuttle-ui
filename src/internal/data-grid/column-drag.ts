/** Lets a reader drag a column by its header, and shows columns on their way to another place. */
import { eachFrame, edgeSpeed, limited, placeFor, shiftsTo } from "../arrange.js";
import type { Slot } from "../arrange.js";
import { isCalm } from "../media.js";
import { PointerDrag } from "../pointer-drag.js";
import { ColumnMotion } from "./column-motion.js";
import { groupOf, movedTo } from "./order.js";
import type { Covered } from "./pins.js";
import type { ShownColumn } from "./shown-columns.js";

/** What it needs from the grid. */
export interface ColumnDragOptions {
  readonly root: () => ShadowRoot | null;
  /** The columns that show, as they are now. */
  readonly columns: () => readonly ShownColumn[];
  /** The keys of all columns. */
  readonly order: () => readonly string[];
  /** The columns that would show with another order. */
  readonly arranged: (order: readonly string[]) => readonly ShownColumn[];
  /** What the pinned columns cover. */
  readonly covered: () => Covered;
  readonly isRtl: () => boolean;
  /** The reader has dropped a column there. */
  readonly commit: (key: string, order: readonly string[]) => void;
  readonly update: () => void;
}

/** What is known since the column was lifted. */
interface Lifted {
  readonly key: string;
  /** The columns that show, to see when they change. */
  readonly keys: readonly string[];
  /** Its place in the row. */
  readonly at: number;
  /** The columns at the same edge, by their place in the row, and the room that each has. */
  readonly side: readonly number[];
  readonly slots: readonly Slot[];
  /** Those of them that can move: all but the checkboxes. */
  readonly group: readonly ShownColumn[];
  readonly groupSlots: readonly Slot[];
  /** Its place in the group. */
  readonly from: number;
  readonly x: number;
  readonly scrollLeft: number;
  /** `-1` from right to left. */
  readonly direction: 1 | -1;
  readonly isCalm: boolean;
}

/** See the top of the file. */
export class ColumnDrag {
  readonly #options: ColumnDragOptions;
  readonly #pointer = new PointerDrag();
  readonly #motion: ColumnMotion;
  #lifted: Lifted | undefined;
  #x = 0;
  /** Where it would go now, among its group, and the order that this gives. */
  #place = 0;
  #order: readonly string[] = [];
  /** Where the columns were on the screen before they changed, by their key. */
  #before: ReadonlyMap<string, number> | undefined;
  /** The column that lies over the others, until it is at its place. */
  key: string | undefined;

  constructor(options: ColumnDragOptions) {
    this.#options = options;
    this.#motion = new ColumnMotion(options.root);
  }

  /** For `touchmove` on the headers. */
  get touchMoved(): (event: Event) => void {
    return this.#pointer.touchMoved;
  }
  /** Stops the drag, and puts everything back. */
  stop(): void {
    this.#pointer.stop();
  }
  /** Everything is at its place at once, unless the reader is dragging. */
  finish(): void {
    if (!this.#pointer.isOn) this.#motion.clear();
  }

  /** Waits for a drag after a press on the header of a column. */
  begin(event: PointerEvent, key: string): void {
    const { columns } = this.#options;
    if (groupOf(columns(), key).length < 2) return;
    this.#pointer.begin(
      event,
      {
        start: () => this.#lift(key, event.clientX),
        move: (x) => {
          this.#x = x;
          this.#follow();
        },
        end: (isDropped) => this.#drop(isDropped),
      },
      { holds: event.pointerType === "touch" },
    );
  }

  get #headers(): readonly HTMLElement[] {
    const row = this.#options.root()?.querySelector('[part="header-row"]');
    return [...(row?.children ?? [])].filter((one) => one instanceof HTMLElement);
  }
  get #grid(): HTMLElement | null {
    return this.#options.root()?.querySelector<HTMLElement>('[part="grid"]') ?? null;
  }
  get #line(): HTMLElement | null {
    return this.#options.root()?.querySelector<HTMLElement>('[part="drop-line"]') ?? null;
  }

  #lift(key: string, x: number): void {
    this.#motion.clear();
    const { columns, order, isRtl, update } = this.#options;
    const shown = columns();
    const at = shown.findIndex((column) => column.key === key);
    const direction = isRtl() ? -1 : 1;
    const all: readonly Slot[] = this.#headers.map((header) => {
      const { left, right, width } = header.getBoundingClientRect();
      return { start: direction === 1 ? left : -right, size: width };
    });
    const side = [...shown.keys()].filter((one) => shown[one]?.side === shown[at]?.side);
    const group = groupOf(shown, key);
    const slotAt = (one: number): Slot => all[one] ?? { start: 0, size: 0 };
    this.#lifted = {
      key,
      keys: shown.map((column) => column.key),
      at,
      side,
      slots: side.map(slotAt),
      group,
      groupSlots: group.map((column) => slotAt(shown.indexOf(column))),
      from: group.findIndex((column) => column.key === key),
      x,
      scrollLeft: this.#grid?.scrollLeft ?? 0,
      direction,
      isCalm: isCalm(),
    };
    this.key = key;
    this.#x = x;
    this.#place = this.#lifted.from;
    this.#order = order();
    if (!this.#lifted.isCalm) this.#motion.frame(this.#headers[at]);
    this.#arrange(this.#lifted);
    this.#follow();
    eachFrame(this.#scroll);
    update();
  }

  /** How far the column has scrolled since it was lifted. A pinned one does not. */
  #scrolled({ group, scrollLeft }: Lifted): number {
    return group[0]?.side === undefined ? (this.#grid?.scrollLeft ?? 0) - scrollLeft : 0;
  }
  #follow(): void {
    const lifted = this.#lifted;
    if (!lifted) return;
    const { groupSlots, from, direction, x } = lifted;
    const scrolled = this.#scrolled(lifted);
    const distance = limited(groupSlots, from, direction * (this.#x - x + scrolled));
    const place = placeFor(groupSlots, from, distance);
    if (place !== this.#place) {
      this.#place = place;
      this.#order = movedTo(this.#options.order(), lifted.group, lifted.key, place);
      this.#arrange(lifted);
    }
    if (!lifted.isCalm) this.#motion.follow(lifted.at, direction * distance, scrolled);
  }
  /** Makes room for it: the others slide to where they would be. */
  #arrange(lifted: Lifted): void {
    const { keys, at, side, slots, direction } = lifted;
    if (lifted.isCalm) {
      this.#showLine(lifted);
      return;
    }
    const next = this.#options
      .arranged(this.#order)
      .map(({ key }) => side.indexOf(keys.indexOf(key)));
    const shifts = shiftsTo(
      slots,
      next.filter((one) => one !== -1),
    );
    const by = keys.map((_, one) => direction * (shifts[side.indexOf(one)] ?? 0));
    this.#motion.show(by, { top: at, isSmooth: true });
  }
  /** Without motion: only a line where it would go. */
  #showLine(lifted: Lifted): void {
    const { groupSlots, from, direction } = lifted;
    const [line, grid] = [this.#line, this.#grid];
    const slot = groupSlots[this.#place];
    if (!line || !grid || !slot) return;
    line.hidden = this.#place === from;
    const edge = this.#place > from ? slot.start + slot.size : slot.start;
    line.style.left = `${direction * edge - this.#scrolled(lifted) - grid.getBoundingClientRect().left}px`;
  }

  /** Scrolls while the pointer is near an edge that the reader has moved toward. */
  readonly #scroll = (time: number): boolean => {
    const [lifted, grid] = [this.#lifted, this.#grid];
    if (!lifted || !grid) return false;
    const { start, end } = this.#options.covered();
    const { left } = grid.getBoundingClientRect();
    const [before, after] = lifted.direction === 1 ? [start, end] : [end, start];
    const speed = edgeSpeed(this.#x, left + before, left + grid.clientWidth - after);
    if (lifted.group[0]?.side === undefined && speed * (this.#x - lifted.x) > 0)
      grid.scrollLeft += speed * time;
    // The reader can also scroll with a wheel.
    this.#follow();
    if (lifted.isCalm) this.#showLine(lifted);
    return true;
  };

  #drop(isDropped: boolean): void {
    const lifted = this.#lifted;
    if (!lifted) return;
    const line = this.#line;
    if (line) line.hidden = true;
    this.#lifted = undefined;
    this.remember();
    if (isDropped && this.#place !== lifted.from) this.#options.commit(lifted.key, this.#order);
    // Also when the order is the same: the column still has to go to its place.
    this.#options.update();
  }

  /** Keeps where the columns are on the screen, before they change. */
  remember(): void {
    if (this.#before) return;
    const headers = this.#headers;
    this.#before = new Map(
      this.#options
        .columns()
        .map(({ key }, at) => [key, headers[at]?.getBoundingClientRect().left ?? 0]),
    );
  }
  /** The columns are others now. They only have to go somewhere when their order has changed. */
  changed(before: readonly string[]): void {
    const now = this.#options.columns().map(({ key }) => key);
    const [old, next] = [
      before.filter((key) => now.includes(key)),
      now.filter((key) => before.includes(key)),
    ];
    const isSame = old.every((key, at) => key === next[at]);
    if (this.#lifted && (!isSame || now.length !== before.length)) this.stop();
    else if (isSame && !this.key) this.#before = undefined;
  }
  /** Lets the columns go from where they were to where they are now. */
  settle(): void {
    if (!this.#before || this.#lifted) return;
    const before = this.#before;
    this.#before = undefined;
    this.#motion.clear();
    const headers = this.#headers;
    const by = this.#options.columns().map(({ key }, at) => {
      const old = before.get(key);
      return old === undefined ? 0 : old - (headers[at]?.getBoundingClientRect().left ?? 0);
    });
    const keys = this.#options.columns().map(({ key }) => key);
    // Without a drag, the one that goes furthest is the one that was moved.
    const furthest = Math.max(...by.map(Math.abs));
    const top = this.key ? keys.indexOf(this.key) : by.findIndex((x) => Math.abs(x) === furthest);
    void this.#motion.glide(by, { top, isFramed: this.key !== undefined }).then(() => {
      if (!this.key || this.#lifted) return;
      this.key = undefined;
      this.#options.update();
    });
  }
}
