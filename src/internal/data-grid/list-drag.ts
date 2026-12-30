/** Lets a reader drag the rows of a list, and shows rows on their way to another place. */
import { animationsEnded } from "../animations.js";
import { eachFrame, edgeSpeed, limited, placeFor, shiftsTo } from "../arrange.js";
import type { Slot } from "../arrange.js";
import { PointerDrag } from "../pointer-drag.js";
import { isCalm } from "./column-motion.js";

/** What it needs from the list. */
export interface ListDragOptions {
  /** All rows that show. Each has its key in `data-key`. */
  readonly rows: () => readonly HTMLElement[];
  /** What scrolls. */
  readonly scroller: () => HTMLElement | null;
  /** Where the row would go, for a reader who wants less motion. */
  readonly line: () => HTMLElement | null;
  /** The reader has dropped a row at another place among those that it was dragged with. */
  readonly commit: (key: string, place: number) => void;
}

/** What is known since the row was lifted. */
interface Lifted {
  readonly key: string;
  readonly rows: readonly HTMLElement[];
  readonly slots: readonly Slot[];
  readonly from: number;
  readonly y: number;
  readonly scrollTop: number;
  readonly isCalm: boolean;
}

const SMOOTH = "transform var(--cuttle-duration-normal) var(--cuttle-easing)";
const put = ({ style }: HTMLElement, y: number, isSmooth: boolean): void => {
  style.transform = `translateY(${y}px)`;
  style.transition = isSmooth ? SMOOTH : "none";
};

/** See the top of the file. */
export class ListDrag {
  readonly #options: ListDragOptions;
  readonly #pointer = new PointerDrag();
  #lifted: Lifted | undefined;
  #y = 0;
  #place = 0;
  /** Where the rows were on the screen before they changed. */
  #before: ReadonlyMap<string, number> | undefined;
  /** The row that lies over the others, until it is at its place. */
  #key: string | undefined;
  /** The last animation. An older one does not clear what a newer one shows. */
  #turn = 0;

  constructor(options: ListDragOptions) {
    this.#options = options;
  }

  /** For `touchmove` on the list. */
  get touchMoved(): (event: Event) => void {
    return this.#pointer.touchMoved;
  }
  /** Stops the drag, and puts everything back. */
  stop(): void {
    this.#pointer.stop();
  }

  /** Waits for a drag after a press on a row. `keys` are the rows that it can change places with, and itself. */
  begin(
    event: PointerEvent,
    { key, keys, holds }: { key: string; keys: readonly string[]; holds: boolean },
  ): void {
    if (keys.length < 2) return;
    this.#pointer.begin(
      event,
      {
        start: () => this.#lift(key, keys, event.clientY),
        move: (_, y) => {
          this.#y = y;
          this.#follow();
        },
        end: (isDropped) => this.#drop(isDropped),
      },
      { holds },
    );
  }

  #lift(key: string, keys: readonly string[], y: number): void {
    this.#clear();
    const all = this.#options.rows();
    const rows = keys.flatMap((one) => all.find((row) => row.dataset["key"] === one) ?? []);
    const from = keys.indexOf(key);
    this.#lifted = {
      key,
      rows,
      slots: rows.map((row) => {
        const { top, height } = row.getBoundingClientRect();
        return { start: top, size: height };
      }),
      from,
      y,
      scrollTop: this.#options.scroller()?.scrollTop ?? 0,
      isCalm: isCalm(),
    };
    this.#key = key;
    this.#y = y;
    this.#place = from;
    this.#mark();
    this.#arrange(this.#lifted);
    this.#follow();
    eachFrame(this.#scroll);
  }
  #follow(): void {
    const lifted = this.#lifted;
    if (!lifted) return;
    const { rows, slots, from, y, scrollTop } = lifted;
    const scrolled = (this.#options.scroller()?.scrollTop ?? 0) - scrollTop;
    const distance = limited(slots, from, this.#y - y + scrolled);
    const place = placeFor(slots, from, distance);
    if (place !== this.#place) {
      this.#place = place;
      this.#arrange(lifted);
    }
    const row = rows[from];
    if (row && !lifted.isCalm) put(row, distance, false);
  }
  /** Makes room for it, or shows a line there. */
  #arrange({ rows, slots, from, isCalm: isQuiet }: Lifted): void {
    if (isQuiet) {
      const [line, row] = [this.#options.line(), rows[this.#place]];
      if (!line || !row) return;
      line.hidden = this.#place === from;
      line.style.top = `${row.offsetTop + (this.#place > from ? row.offsetHeight : 0)}px`;
      return;
    }
    const others = [...rows.keys()].filter((at) => at !== from);
    const shifts = shiftsTo(slots, others.toSpliced(this.#place, 0, from));
    for (const at of others) {
      const row = rows[at];
      if (row) put(row, shifts[at] ?? 0, true);
    }
  }
  /** Scrolls while the pointer is near an edge that the reader has moved toward. */
  readonly #scroll = (time: number): boolean => {
    const [lifted, scroller] = [this.#lifted, this.#options.scroller()];
    if (!lifted || !scroller) return false;
    const { top, bottom } = scroller.getBoundingClientRect();
    const speed = edgeSpeed(this.#y, top, bottom);
    if (speed * (this.#y - lifted.y) > 0) scroller.scrollTop += speed * time;
    this.#follow();
    return true;
  };
  #drop(isDropped: boolean): void {
    const lifted = this.#lifted;
    if (!lifted) return;
    const line = this.#options.line();
    if (line) line.hidden = true;
    this.#lifted = undefined;
    this.remember();
    if (isDropped && this.#place !== lifted.from) this.#options.commit(lifted.key, this.#place);
    // Nothing else tells it to go back to its place.
    else this.settle();
  }

  /** Keeps where the rows are on the screen, before they change. */
  remember(): void {
    this.#before ??= new Map(
      this.#options
        .rows()
        .map((row) => [row.dataset["key"] ?? "", row.getBoundingClientRect().top]),
    );
  }
  /** Lets the rows go from where they were to where they are now. */
  settle(): void {
    if (!this.#before || this.#lifted) return;
    const before = this.#before;
    this.#before = undefined;
    this.#clear();
    const rows = this.#options.rows();
    const by = rows.map((row) => {
      const { top, height } = row.getBoundingClientRect();
      // Nothing to see while the list is closed.
      return height === 0 ? 0 : (before.get(row.dataset["key"] ?? "") ?? top) - top;
    });
    if (isCalm() || by.every((y) => Math.abs(y) < 1)) {
      this.#key = undefined;
      return;
    }
    const furthest = Math.max(...by.map(Math.abs));
    this.#key ??= rows[by.findIndex((y) => Math.abs(y) === furthest)]?.dataset["key"];
    this.#mark();
    const turn = this.#turn;
    for (const [at, row] of rows.entries()) put(row, by[at] ?? 0, false);
    // The browser has to see them there first, or there is nothing to animate.
    rows[0]?.getBoundingClientRect();
    for (const row of rows) put(row, 0, true);
    const scroller = this.#options.scroller();
    void (scroller ? animationsEnded(scroller) : Promise.resolve()).then(() => {
      if (turn !== this.#turn) return;
      this.#clear();
      this.#key = undefined;
    });
  }
  #mark(): void {
    for (const row of this.#options.rows())
      row.toggleAttribute("data-moving", row.dataset["key"] === this.#key);
  }
  #clear(): void {
    this.#turn += 1;
    for (const row of this.#options.rows()) {
      row.style.removeProperty("transform");
      row.style.removeProperty("transition");
      row.removeAttribute("data-moving");
    }
  }
}
