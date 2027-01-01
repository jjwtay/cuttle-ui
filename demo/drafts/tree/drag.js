/**
 * Dragging a row: above or below another one, or into it. Holding it over a closed row opens that
 * one, and holding it over a pager turns the page.
 */
import { edgeSpeed, eachFrame } from "cuttle-ui/internal/arrange.js";
import { PointerDrag } from "cuttle-ui/internal/pointer-drag.js";
import { boxOf, DraftTreePager, DraftTreeRow } from "./row.js";

/** How long it takes to open a row or to turn a page, in milliseconds. */
const WAIT = 700;
/** How much of a row, at the top and at the bottom, is for the place beside it. */
const EDGE = 0.28;

export class RowDrag {
  /** Where the row would go. */
  line = document.createElement("div");
  /** The element that the pointer came down on. */
  held = undefined;
  #tree;
  #pointer = new PointerDrag();
  #ghost = document.createElement("div");
  #id;
  #x = 0;
  #y = 0;
  #target;
  #over;
  #timer;
  #hasMoved = false;

  constructor(tree) {
    this.#tree = tree;
    this.line.className = "drop-line";
    this.line.hidden = true;
    this.#ghost.className = "drag-ghost";
  }
  get touchMoved() {
    return this.#pointer.touchMoved;
  }
  /** After a touch comes a press of a mouse, which would take the focus and close the menu. */
  touchEnded = (event) => {
    if (this.#hasOpened && event.cancelable) event.preventDefault();
    this.#hasOpened = false;
  };
  #hasOpened = false;

  pressed(event) {
    const path = event.composedPath();
    const row = path.find((one) => one instanceof DraftTreeRow || one instanceof DraftTreePager);
    const isInForm = row?.panel && path.includes(row.panel);
    const isBusy =
      isInForm ||
      path.some((one) => one.part?.contains("arrow") || one.classList?.contains("more"));
    if (event.button !== 0 || !(row instanceof DraftTreeRow) || row.isWaiting || isBusy) return;
    const isFinger = event.pointerType !== "mouse";
    this.#pointer.begin(
      event,
      {
        start: () => this.#start(row, event),
        move: (x, y) => this.#moved(x, y),
        end: (isDropped) => this.#end(isDropped, isFinger),
      },
      { holds: isFinger },
    );
  }

  #start(row, { clientX, clientY }) {
    this.#id = row.node.id;
    this.held = row;
    this.#hasMoved = false;
    [this.#x, this.#y] = [clientX, clientY];
    row.classList.add("is-dragged");
    this.#tree.classList.add("is-dragging");
    this.#ghost.textContent = row.node.name;
    document.body.append(this.#ghost);
    this.#follow();
    eachFrame(this.#scroll);
  }
  #moved(x, y) {
    this.#hasMoved ||= Math.hypot(x - this.#x, y - this.#y) > 4;
    [this.#x, this.#y] = [x, y];
    this.#follow();
  }
  #follow() {
    this.#ghost.style.translate = `${this.#x + 14}px ${this.#y + 10}px`;
    this.#aim();
  }
  #scroll = (time) => {
    if (!this.held) return false;
    const { scroller } = this.#tree;
    const { left, right, top, bottom } = scroller.getBoundingClientRect();
    const speed = this.#x < left || this.#x > right ? 0 : edgeSpeed(this.#y, top, bottom);
    const before = scroller.scrollTop;
    if (speed !== 0 && this.#hasMoved) scroller.scrollTop += speed * time;
    if (scroller.scrollTop !== before) this.#aim();
    return true;
  };

  /** The row under the pointer. A pager that stays in view lies over the others. */
  #rowAt() {
    const over = document.elementFromPoint(this.#x, this.#y);
    const row = over?.closest("draft-tree-row, draft-tree-pager");
    if (!row || !this.#tree.contains(row)) return undefined;
    const { top, bottom } = boxOf(row);
    return this.#y >= top && this.#y <= bottom ? row : undefined;
  }
  /** Finds out where it would go, and shows it. */
  #aim() {
    const row = this.#rowAt();
    this.#target = undefined;
    if (row instanceof DraftTreePager) this.#aimAtPager(row);
    else if (row && !row.isWaiting) this.#aimAtRow(row);
    else this.#wait(undefined);
    const isRefused = !this.#target && !(row instanceof DraftTreePager);
    this.#ghost.classList.toggle("is-refused", isRefused);
    this.#draw();
  }
  #aimAtPager(pager) {
    const { left, right } = pager.shadowRoot
      .querySelector('[part="number"], [part="field"]')
      .getBoundingClientRect();
    const isNext = this.#x > (left + right) / 2;
    const isOff = isNext ? pager.page >= pager.pages : pager.page <= 1;
    const name = isOff ? "" : isNext ? "next" : "previous";
    this.#wait(
      name ? `${pager.list}:${name}` : undefined,
      () => {
        this.#tree.turn(pager.list, pager.page + (isNext ? 1 : -1));
        // And the page after that, for as long as it stays there.
        this.#over = undefined;
        void this.#tree.updated().then(() => this.held && this.#aim());
      },
      () => (pager.over = ""),
    );
    pager.over = name;
  }
  #aimAtRow(row) {
    const tree = this.#tree;
    const { node } = row;
    const { parent, at } = tree.find(node.id);
    const { top, height } = boxOf(row);
    const part = (this.#y - top) / height;
    const isInside = tree.accepts(this.#id, node) && node.id !== this.#id;
    const isBeside = tree.accepts(this.#id, parent);
    const edge = isInside ? (isBeside ? EDGE : 0) : 0.5;
    const canOpen = isInside && row.isParent && !row.open && part >= edge && part <= 1 - edge;
    this.#wait(canOpen ? node.id : undefined, () => {
      tree.toggle(node.id, true);
      void tree.updated().then(() => this.held && this.#aim());
    });
    if (isInside && part >= edge && (part <= 1 - edge || row.open))
      this.#target = { row, into: node, index: 0, side: "inside" };
    else if (isBeside && part < 0.5)
      this.#target = { row, into: parent, index: at, side: "before" };
    else if (isBeside) this.#target = { row, into: parent, index: at + 1, side: "after" };
  }
  /** Does something when the pointer stays over the same thing. */
  #wait(over, then, leave) {
    if (this.#over === over) return;
    clearTimeout(this.#timer);
    this.#leave?.();
    this.#leave = leave;
    this.#over = over;
    if (over !== undefined) this.#timer = setTimeout(then, WAIT);
  }
  #leave;

  #draw() {
    for (const row of this.#tree.querySelectorAll(".is-target")) row.classList.remove("is-target");
    const target = this.#target;
    this.line.hidden = !target || target.side === "inside";
    if (!target) return;
    const { row, side } = target;
    if (side === "inside") {
      row.classList.add("is-target");
      return;
    }
    const box = boxOf(row);
    const frame = this.#tree.getBoundingClientRect();
    const text = row.shadowRoot.querySelector('[part="checkbox"]').getBoundingClientRect();
    const isRtl = getComputedStyle(row).direction === "rtl";
    // Under an open row it goes below everything in it.
    const bottom = row.open ? row.getBoundingClientRect().bottom : box.bottom;
    Object.assign(this.line.style, {
      top: `${(side === "before" ? box.top : bottom) - frame.top - 1}px`,
      left: `${(isRtl ? box.left : text.left) - frame.left}px`,
      width: `${isRtl ? text.right - box.left : box.right - text.left}px`,
    });
  }

  #end(isDropped, isFinger) {
    const { held } = this;
    const target = this.#target;
    const id = this.#id;
    this.#wait(undefined);
    this.held = undefined;
    this.#target = undefined;
    held.classList.remove("is-dragged");
    this.#tree.classList.remove("is-dragging");
    this.#ghost.remove();
    this.#draw();
    // Another page was shown while it was held.
    if (held.hidden) this.#tree.draw();
    // Holding a finger still on a row opens its menu.
    if (isDropped && isFinger && !this.#hasMoved) {
      this.#hasOpened = true;
      this.#tree.openMenuFor(id, { x: this.#x, y: this.#y });
    } else if (isDropped && target) {
      const { parent, at } = this.#tree.find(id);
      const isAfter = parent === target.into && at < target.index;
      this.#tree.move(id, target.into, target.index - (isAfter ? 1 : 0));
    }
  }
}
