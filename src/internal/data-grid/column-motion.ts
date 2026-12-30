/** Moves whole columns on the screen, each with its header and its cells. It only decorates. */
import { animationsEnded } from "../animations.js";

/** Whether the reader has asked for less motion. */
export const isCalm = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

const SMOOTH = "transform var(--cuttle-duration-normal) var(--cuttle-easing)";
const selectorOf = (at: number): string =>
  `[part="header-row"] > :nth-child(${at + 1}), [part~="row"] > :nth-child(${at + 1})`;

/**
 * Has one rule for each column in a style sheet of its own. So it also counts for rows that are
 * drawn on the way, and no cell has to change.
 */
export class ColumnMotion {
  readonly #root: () => ShadowRoot | null;
  readonly #sheet = new CSSStyleSheet();
  #count = 0;
  /** Where the one that follows the pointer is, and the frame around it. */
  #followed: number | undefined;
  #frame: HTMLElement | undefined;
  /** The last animation. An older one does not clear what a newer one shows. */
  #turn = 0;

  constructor(root: () => ShadowRoot | null) {
    this.#root = root;
  }

  /** Puts each column this many pixels beside its place. `top` is above the others, and follows at once. */
  show(by: readonly number[], { top, isSmooth }: { top: number; isSmooth: boolean }): void {
    const root = this.#root();
    if (!root) return;
    this.#followed = undefined;
    if (by.length !== this.#count) {
      this.#count = by.length;
      this.#sheet.replaceSync(
        by.map((_, at) => `${selectorOf(at)} { background-color: inherit; }`).join("\n"),
      );
    }
    for (const [at, x] of by.entries()) {
      const rule = this.#sheet.cssRules[at];
      if (!(rule instanceof CSSStyleRule)) continue;
      const { style } = rule;
      style.setProperty("transform", `translateX(${x}px)`);
      style.setProperty("transition", isSmooth ? SMOOTH : "none");
      if (at === top) style.setProperty("z-index", "3");
      else style.removeProperty("z-index");
    }
    if (!root.adoptedStyleSheets.includes(this.#sheet))
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, this.#sheet];
  }
  /**
   * Puts a frame around a column, with the shadow of the theme. It is one element beside the cells,
   * because the shadows of many cells do not become one, and are slow to paint.
   */
  frame(header: HTMLElement | undefined): void {
    const root = this.#root();
    const element = root?.querySelector<HTMLElement>('[part="moving-frame"]');
    const grid = root?.querySelector<HTMLElement>('[part="grid"]');
    if (!element || !grid) return;
    this.#frame = header && element;
    element.hidden = !header;
    if (!header) return;
    const [around, { left, width }] = [
      grid.getBoundingClientRect(),
      header.getBoundingClientRect(),
    ];
    element.style.left = `${left - around.left}px`;
    element.style.width = `${width}px`;
    element.style.height = `${Math.min(grid.clientHeight, grid.scrollHeight)}px`;
    this.#putFrame(0, false);
  }
  #putFrame(x: number, isSmooth: boolean): void {
    this.#frame?.style.setProperty("transform", `translateX(${x}px)`);
    this.#frame?.style.setProperty("transition", isSmooth ? SMOOTH : "none");
  }
  /** Moves only one of them, without the others noticing. The frame does not scroll with the grid. */
  follow(at: number, x: number, scrolled: number): void {
    const rule = this.#sheet.cssRules[at];
    this.#putFrame(x - scrolled, false);
    if (x === this.#followed || !(rule instanceof CSSStyleRule)) return;
    this.#followed = x;
    rule.style.setProperty("transform", `translateX(${x}px)`);
    rule.style.setProperty("transition", "none");
  }
  /** Everything is at its place, at once. */
  clear(): void {
    this.#turn += 1;
    this.frame(undefined);
    const root = this.#root();
    if (!root?.adoptedStyleSheets.includes(this.#sheet)) return;
    root.adoptedStyleSheets = root.adoptedStyleSheets.filter((one) => one !== this.#sheet);
  }
  /** Lets the columns go to their place, from this many pixels beside it. Resolves when they are there. */
  async glide(
    by: readonly number[],
    { top, isFramed }: { readonly top: number; readonly isFramed: boolean },
  ): Promise<void> {
    this.clear();
    const head = this.#root()?.querySelector('[part="header-row"]');
    const header = head?.children[top];
    if (!head || isCalm() || by.every((x) => Math.abs(x) < 1)) return;
    const turn = this.#turn;
    if (isFramed && header instanceof HTMLElement) this.frame(header);
    this.show(by, { top, isSmooth: false });
    this.#putFrame(by[top] ?? 0, false);
    // The browser has to see them there first, or there is nothing to animate.
    head.getBoundingClientRect();
    this.show(
      by.map(() => 0),
      { top, isSmooth: true },
    );
    this.#putFrame(0, true);
    await animationsEnded(head);
    if (turn === this.#turn) this.clear();
  }
}
