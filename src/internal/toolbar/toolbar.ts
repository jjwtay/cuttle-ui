/** The toolbar: tools for the page, at one of its sides. */
import { barChanged } from "../bar.js";
import type { BarSize, ToolbarSide } from "../bar.js";
import { stacked } from "../bar-variables.js";
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { indexAfter } from "../popup/list-keys.js";
import { SAFE } from "../safe-area.js";
import { flagSlot } from "../slots.js";
import { isUsable, release, setReachable, stopsOf } from "./stops.js";

const AT_A_SIDE = ':is([data-side="start"], [data-side="end"])';
const base = `
  :host { display: flex; flex: none; width: fit-content; min-height: 0; }
  :host(:is([side="top"], [side="bottom"])) { width: auto; min-width: 0; }
  /* The theme sets how far the buttons are from the long edges, and from the short ones. */
  [part="base"] {
    --_pad: 0px;
    --_ends: 0px;
    box-sizing: border-box;
    display: flex;
    flex: 1 1 auto;
    min-width: 0;
    padding: var(--_pad) var(--_ends);
    overflow: auto;
    background-color: var(--cuttle-color-surface);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    scrollbar-width: none;
  }
  [part="content"], [part="end"] { display: flex; flex: none; gap: inherit; align-items: center; }
  [part="end"] { margin-inline-start: auto; }
  [part="base"]:not([data-has-content]) [part="content"],
  [part="base"]:not([data-has-end]) [part="end"] { display: none; }
  ::slotted(*) { flex: none; }

  ${AT_A_SIDE} { flex-direction: column; padding: var(--_ends) var(--_pad); }
  ${AT_A_SIDE} > * { flex-direction: column; align-items: stretch; }
  ${AT_A_SIDE} > [part="end"] { margin-block-start: auto; margin-inline-start: 0; }
  /* Buttons with a text are as wide as the bar, and those with only an icon stay square. */
  ${AT_A_SIDE} { ${stacked} }
  ${AT_A_SIDE} ::slotted(cuttle-button[icon-only]) { align-self: flex-start; }

  /* Its color goes on at the edges that a phone needs for itself. */
  [data-side="start"] { border-inline-start: ${SAFE.inline} solid transparent; }
  [data-side="end"] { border-inline-end: ${SAFE.inline} solid transparent; }
  [data-side="bottom"] { border-block-end: ${SAFE.bottom} solid transparent; }

  /* There is little room for the focus ring, and what scrolls cuts it off. */
  :host { --_offset: var(--cuttle-focus-offset); }
  [data-size="small"] { --cuttle-focus-offset: min(var(--_offset), 1px); }
`;

/**
 * A toolbar at a side of the page. It has no events of its own: the buttons in it have theirs.
 *
 * Tab goes into it once, and the arrow keys go through it.
 *
 * Slots: buttons, toggles, menus and dividers, and `end` for those at the other end. Parts: `base`,
 * `content` and `end`.
 */
export class CuttleToolbar extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    side: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    label: {},
  };

  /**
   * The side of the page that it is at. What opens from it goes to the other side. `start` is the
   * left, or the right in a language that is written from there. Default: `start`.
   */
  declare side: ToolbarSide;
  /**
   * Default: `medium`. `small` is a skinny one of 32px. Its buttons are extra small then, unless they
   * have a size of their own.
   */
  declare size: BarSize;
  /** What the tools are for, for a screen reader. */
  declare label: string;

  protected override readonly component = "toolbar";
  protected override readonly componentStyles = {
    base,
    forcedColors: `[part="base"] { border: 1px solid CanvasText; }`,
  };
  readonly #tools = new MutationObserver(() => this.#sync());
  readonly #sizes = new ResizeObserver(() => this.#sync());
  /** What it changed, to give it back when it leaves the bar. */
  #stops: readonly HTMLElement[] = [];
  /** Where Tab goes to. */
  #current: HTMLElement | undefined;

  constructor() {
    super();
    this.side = "start";
    this.size = "medium";
    this.label = "";
    this.addEventListener("focusin", this.#focused);
    // Before a menu or a toggle group in it, which use the arrows too.
    this.addEventListener("keydown", this.#keyPressed, { capture: true });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#tools.observe(this, {
      attributeFilter: ["disabled", "hidden", "slot"],
      childList: true,
      subtree: true,
    });
    // After it was hidden.
    this.#sizes.observe(this);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#tools.disconnect();
    this.#sizes.disconnect();
  }

  get #isAtASide(): boolean {
    return this.side === "start" || this.side === "end";
  }

  protected override render(): unknown {
    return html`<div
      part="base"
      role="toolbar"
      aria-label=${this.label || nothing}
      aria-orientation=${this.#isAtASide ? "vertical" : "horizontal"}
      data-side=${this.side}
      data-size=${this.size}
      @slotchange=${this.#slotChanged}
    >
      <div part="content"><slot></slot></div>
      <div part="end"><slot name="end"></slot></div>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has("side") || changed.has("size")) barChanged(this);
    this.#sync();
  }

  readonly #slotChanged = (event: Event): void => {
    flagSlot(event, event.currentTarget as HTMLElement);
    // What is in the slot shows only now.
    this.#sync();
  };

  /** Only one of its buttons can be reached with Tab. */
  #sync(): void {
    const across = this.#isAtASide ? "horizontal" : "vertical";
    for (const child of this.children)
      if (child.localName === "cuttle-divider") child.setAttribute("orientation", across);

    const stops = stopsOf(this);
    for (const stop of this.#stops) if (!stops.includes(stop)) release(stop);
    this.#stops = stops;
    const { activeElement } = document;
    const usable = stops.filter(isUsable);
    this.#current =
      usable.find((stop) => stop === activeElement) ??
      usable.find((stop) => stop === this.#current) ??
      usable[0];
    for (const stop of stops) setReachable(stop, stop === this.#current);
  }

  readonly #focused = ({ target }: Event): void => {
    if (this.#stops.some((stop) => stop === target)) this.#sync();
  };
  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const usable = this.#stops.filter(isUsable);
    const index = usable.findIndex((stop) => stop === event.target);
    if (index === -1) return;
    const next = usable[indexAfter(this.#keyOf(event), index, usable.length) ?? -1];
    if (!next) return;
    next.focus();
    event.preventDefault();
    event.stopPropagation();
  };
  /** The key as if the bar was a list from top to bottom. */
  #keyOf({ key }: KeyboardEvent): string {
    if (this.#isAtASide || !key.startsWith("Arrow")) return key;
    const [next, previous] =
      getComputedStyle(this).direction === "rtl"
        ? ["ArrowLeft", "ArrowRight"]
        : ["ArrowRight", "ArrowLeft"];
    return key === next ? "ArrowDown" : key === previous ? "ArrowUp" : "";
  }
}
