/** A row that a finger swipes to the side, for the buttons behind it. A menu has the same buttons. */
import "../../button.js";
import "../../menu.js";
import { animationsEnded } from "../animations.js";
import { CuttleElement } from "../element.js";
import { icon } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { followDrag } from "../touch/drag.js";
import { CuttleSwipeAction } from "./swipe-action.js";
import type { SwipeSelectDetail } from "./swipe-action.js";
import { swipeBase, swipeForcedColors } from "./swipe-styles.js";

/** The side of a row: `start` is the left one, except in a language that starts at the right. */
export type SwipeSide = "start" | "end";

/** How much of the row has to go for what happens at once. */
const FAR = 0.6;
/** How much heavier it gets where there is nothing more. */
const HEAVY = 0.25;
/** How far ahead of a quick finger it looks, in milliseconds. */
const AHEAD = 120;

/** The one row that shows its buttons. */
const shown = new Set<CuttleSwipe>();
/** Hides those of every other row. */
const closeOthers = (row: CuttleSwipe): void => {
  for (const one of shown) if (one !== row) one.close();
};

/**
 * A row to swipe. A button with three dots opens a menu with the same buttons, for a mouse, a
 * keyboard and a screen reader. In a `<cuttle-list>` it goes around one `<cuttle-list-item>`.
 *
 * Slots: the row, `start` and `end` for `<cuttle-swipe-action>` elements, and `more-icon`.
 * Events: `cuttle-select` from the button. Calling `preventDefault()` on it stops what the row does
 * then. `cuttle-closed` when a button with `removes` has taken the row away.
 * Parts: `base`, `row`, `content`, `actions` with `actions-start` or `actions-end`, `menu`, `more`,
 * `more-base`, `more-icon` and `menu-popup`.
 */
export class CuttleSwipe extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    disabled: { type: Boolean, reflect: true },
    mouse: { type: Boolean },
    ownMenu: { type: Boolean, attribute: "own-menu" },
    moreLabel: { attribute: "more-label" },
    needsItems: { state: true },
  };

  /** Whether it cannot be swiped, and has no menu. */
  declare disabled: boolean;
  /** Whether a mouse can swipe it too. The reader cannot select its text with a mouse then. */
  declare mouse: boolean;
  /** Whether the page has a menu or buttons of its own for the same, instead of the three dots. */
  declare ownMenu: boolean;
  /** The name of the button with the three dots. Default: `More`. */
  declare moreLabel: string;
  /** Whether somebody has been at the menu. A long list has many that nobody opens. */
  declare protected needsItems: boolean;

  protected override readonly component = "swipe";
  protected override readonly componentStyles = {
    base: swipeBase,
    forcedColors: swipeForcedColors,
  };
  /** How far the row is to the right. */
  #x = 0;
  #before = 0;
  #open: AbortController | undefined;
  readonly #changes = new MutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    this.disabled = false;
    this.mouse = false;
    this.ownMenu = false;
    this.moreLabel = "More";
    this.needsItems = false;
    this.addEventListener("cuttle-select", this.#selected);
    this.addEventListener("click", this.#clicked, { capture: true });
    followDrag(this, {
      axis: "x",
      byMouse: () => this.mouse,
      may: (way) => {
        if (this.disabled || (this.#x === 0 && !this.#hasActions(this.#sideOf(way)))) return false;
        closeOthers(this);
        this.#before = this.#x;
        return true;
      },
      move: (way) => {
        this.#base?.toggleAttribute("data-dragging", true);
        this.#put(this.#limited(this.#before + way));
      },
      end: (_way, speed) => this.#letGo(speed),
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // In a list it is the row for a screen reader, and the item in it is not.
    this.internals.role = this.#isInList ? "listitem" : null;
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#changes.disconnect();
    this.close();
  }

  get #isInList(): boolean {
    return this.parentElement?.localName === "cuttle-list";
  }
  get #base(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="base"]') ?? null;
  }
  /** 1, or -1 where a language starts at the right. */
  get #toward(): number {
    return getComputedStyle(this).direction === "rtl" ? -1 : 1;
  }
  #sideOf(x: number): SwipeSide {
    return x * this.#toward > 0 ? "start" : "end";
  }
  #actionsAt(side: SwipeSide): readonly CuttleSwipeAction[] {
    return [...this.children].filter(
      (child) => child instanceof CuttleSwipeAction && child.slot === side,
    ) as CuttleSwipeAction[];
  }
  #hasActions(side: SwipeSide): boolean {
    return this.#actionsAt(side).length > 0;
  }
  #fullAt(side: SwipeSide): CuttleSwipeAction | undefined {
    return this.#actionsAt(side).find(({ fullSwipe, disabled }) => fullSwipe && !disabled);
  }
  /** How wide the buttons of a side are by themselves. */
  #widthOf(side: SwipeSide): number {
    const container = this.shadowRoot?.querySelector<HTMLElement>(`[part~="actions-${side}"]`);
    if (!container) return 0;
    // They fill the room that the row leaves, so that has to go for a moment.
    container.style.width = "0";
    const width = this.#actionsAt(side).reduce((sum, { offsetWidth }) => sum + offsetWidth, 0);
    container.style.width = "";
    return width;
  }

  /** Shows the buttons of a side. */
  show(side: SwipeSide = "end"): void {
    if (this.disabled || !this.#hasActions(side)) return;
    closeOthers(this);
    this.#put(this.#widthOf(side) * (side === "start" ? 1 : -1) * this.#toward);
    this.#follow();
  }
  /** Hides them. */
  close(): void {
    this.#put(0);
    this.#open?.abort();
    this.#open = undefined;
    shown.delete(this);
  }
  /** Focuses the button with the three dots, or what is in the row. */
  override focus(options?: FocusOptions): void {
    const more = this.shadowRoot?.querySelector<HTMLElement>('[part="more"]');
    const first =
      more ?? this.querySelector<HTMLElement>("cuttle-list-item, a, button, [tabindex]");
    first?.focus(options);
  }

  /** Closes it when the reader goes on with something else. */
  #follow(): void {
    this.#open?.abort();
    this.#open = new AbortController();
    const { signal } = this.#open;
    shown.add(this);
    addEventListener(
      "pointerdown",
      (event) => !event.composedPath().includes(this) && this.close(),
      { signal, capture: true },
    );
    addEventListener("keydown", ({ key }) => key === "Escape" && this.close(), { signal });
  }
  #limited(x: number): number {
    const side = this.#sideOf(x);
    // Closing one side does not open the other one in the same movement.
    if (x * this.#before < 0 || x === 0 || !this.#hasActions(side)) return 0;
    const [sign, far, width] = [Math.sign(x), Math.abs(x), this.offsetWidth];
    if (this.#fullAt(side)) return sign * Math.min(far, width);
    const natural = this.#widthOf(side);
    return sign * (far <= natural ? far : natural + (far - natural) * HEAVY);
  }
  #put(x: number): void {
    this.#x = x;
    const base = this.#base;
    if (!base) return;
    const side = this.#sideOf(x);
    base.style.setProperty("--_x", `${x}px`);
    if (x === 0) delete base.dataset["side"];
    else base.dataset["side"] = side;
    base.toggleAttribute("data-far", this.#isFar());
    for (const one of ["start", "end"]) {
      const actions = this.shadowRoot?.querySelector<HTMLElement>(`[part~="actions-${one}"]`);
      actions?.toggleAttribute("inert", x === 0 || one !== side);
    }
  }
  #isFar(): boolean {
    const isFar = Math.abs(this.#x) > this.offsetWidth * FAR;
    return isFar && this.#fullAt(this.#sideOf(this.#x)) !== undefined;
  }
  #letGo(speed: number): void {
    this.#base?.removeAttribute("data-dragging");
    const side = this.#sideOf(this.#x);
    if (this.#isFar()) {
      this.#fullAt(side)?.choose();
      return;
    }
    const natural = this.#widthOf(side);
    if ((this.#x + speed * AHEAD) * Math.sign(this.#x) > natural / 2) this.show(side);
    else this.close();
  }

  readonly #clicked = (event: Event): void => {
    const row = this.shadowRoot?.querySelector('[part="row"]');
    if (this.#x === 0 || !row || !event.composedPath().includes(row)) return;
    event.preventDefault();
    event.stopPropagation();
    this.close();
  };
  readonly #selected = (event: Event): void => {
    const { target: action } = event;
    if (!(action instanceof CuttleSwipeAction) || action.parentElement !== this) return;
    // After the page has heard it too, which can stop it.
    queueMicrotask(() => {
      if (event.defaultPrevented) return;
      if (action.removes) void this.#leave(action);
      else this.close();
    });
  };
  async #leave({ slot, value }: CuttleSwipeAction): Promise<void> {
    const base = this.#base;
    if (!base || base.dataset["state"] === "closing") return;
    this.#put(this.offsetWidth * (slot === "start" ? 1 : -1) * this.#toward);
    base.style.setProperty("--_height", `${base.offsetHeight}px`);
    base.dataset["state"] = "closing";
    await animationsEnded(base);
    const hadFocus = this.matches(":focus-within");
    this.hidden = true;
    delete base.dataset["state"];
    this.close();
    if (hadFocus) this.#neighbor()?.focus();
    const detail: SwipeSelectDetail = { value };
    this.dispatchEvent(new CustomEvent("cuttle-closed", { detail }));
  }
  /** The row that gets the focus when this one goes away. */
  #neighbor(): CuttleSwipe | undefined {
    for (const next of ["nextElementSibling", "previousElementSibling"] as const)
      for (let one = this[next]; one; one = one[next])
        if (one instanceof CuttleSwipe && !one.hidden) return one;
    return undefined;
  }

  protected override render(): unknown {
    return html`<div part="base" ?data-listed=${this.#isInList}>
      <div part="actions actions-start" inert>
        <slot name="start" @slotchange=${this.#slotChanged}></slot>
      </div>
      <div part="actions actions-end" inert>
        <slot name="end" @slotchange=${this.#slotChanged}></slot>
      </div>
      <div part="row">
        <div part="content"><slot></slot></div>
        ${this.ownMenu || this.disabled ? nothing : this.#menu()}
      </div>
    </div>`;
  }
  #menu(): unknown {
    const wake = (): unknown => (this.needsItems = true);
    return html`<cuttle-menu
      part="menu"
      exportparts="popup: menu-popup"
      align="end"
      label=${this.moreLabel}
      @click=${{ handleEvent: wake, capture: true }}
      @keydown=${{ handleEvent: wake, capture: true }}
    >
      <cuttle-button
        slot="trigger"
        part="more"
        exportparts="base: more-base"
        variant="text"
        size="small"
        icon-only
        aria-label=${this.moreLabel}
        >${icon("more-icon", "M5 12h.01M12 12h.01M19 12h.01")}</cuttle-button
      >
      ${
        this.needsItems
          ? (["start", "end"] as const).flatMap((side) =>
              this.#actionsAt(side).map((action) => this.#item(action)),
            )
          : nothing
      }
    </cuttle-menu>`;
  }
  #item(action: CuttleSwipeAction): unknown {
    const drawing = action.querySelector(':scope > [slot="start"]');
    return html`<cuttle-menu-item
      intent=${action.intent === "danger" ? "danger" : nothing}
      ?disabled=${action.disabled}
      @cuttle-select=${this.#chosenIn(action)}
      >${drawing ? drawing.cloneNode(true) : nothing}${action.label}</cuttle-menu-item
    >`;
  }
  /** What the menu says stays in here. The button says it to the page. */
  #chosenIn(action: CuttleSwipeAction): (event: Event) => void {
    return (event) => {
      event.stopPropagation();
      action.choose();
    };
  }
  readonly #slotChanged = (): void => {
    this.#changes.disconnect();
    for (const action of this.querySelectorAll(":scope > cuttle-swipe-action"))
      this.#changes.observe(action, {
        attributes: true,
        characterData: true,
        childList: true,
        subtree: true,
      });
    this.requestUpdate();
  };
}
