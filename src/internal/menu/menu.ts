/** The menu: a list of things to do, with submenus of any depth. */
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { indexAfter, Typeahead } from "../popup/list-keys.js";
import { Popup } from "../popup/popup.js";
import type { Align } from "../popup/position.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";
import { CuttleMenuItem } from "./menu-item.js";
import { isHeadingTo } from "./triangle.js";
import type { Point } from "./triangle.js";

const base = `
  :host { display: inline-block; vertical-align: middle; }
  :host([slot="submenu"]) { display: contents; }
  ${popupBase}
  [part="popup"][data-covered] { visibility: hidden; }
  [part="back"] {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    width: 100%;
    cursor: pointer;
  }
  [part="back"] svg { width: 1.25em; height: 1.25em; fill: none; stroke: currentColor; stroke-width: 2; }
  [part="back"] svg:dir(rtl) { transform: scaleX(-1); }
  [part="back"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
`;

const HOVER_MS = 150;
const HEADING_MS = 300;
/** In a window this narrow a submenu does not fit beside its menu, so it takes its place. */
const NARROW = "(max-width: 600px)";

/**
 * A menu, which opens from the element in the slot `trigger`. In the slot `submenu` of a
 * `<cuttle-menu-item>` it is a submenu.
 *
 * Slots: the items, and `trigger`. Events: `cuttle-select` from the item, `cuttle-open` and
 * `cuttle-close`. Parts: `popup` and `back`.
 */
export class CuttleMenu extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    open: { type: Boolean, reflect: true },
    align: {},
    label: {},
    backLabel: { attribute: "back-label" },
  };

  /** Whether it is open. */
  declare open: boolean;
  /** The side of the trigger that it lines up with. Default: `start`. */
  declare align: Align;
  /** Its accessible name. Default: the text of the trigger. */
  declare label: string;
  /** The text of the item that goes back from a submenu on a phone. */
  declare backLabel: string;

  protected override readonly component = "menu";
  protected override readonly componentStyles = { base, forcedColors: popupForcedColors };
  readonly #typeahead = new Typeahead();
  #timer: ReturnType<typeof setTimeout> | undefined;
  #pointer: Point = { x: 0, y: 0 };
  readonly #popup = new Popup({
    host: this,
    element: () => this.#panel,
    anchor: () =>
      this.#parentItem && this.#covers ? this.#parentPanel : (this.#parentItem ?? this.#trigger),
    placement: () => {
      if (!this.#parentItem) return { side: "bottom", align: this.align };
      return { side: this.#isRtl ? "left" : "right", align: "start" };
    },
    covers: () => this.#covers,
    // The outermost menu closes all of them.
    closesOutside: true,
    dismiss: (reason) => this.close({ focus: reason === "escape" }),
  });

  constructor() {
    super();
    this.open = false;
    this.align = "start";
    this.label = "";
    this.backLabel = "Back";
    this.addEventListener("click", this.#clicked);
    this.addEventListener("keydown", this.#keyPressed);
    this.addEventListener("pointermove", this.#pointerMoved);
    this.addEventListener("focusout", this.#focusLeft);
  }

  get #panel(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="popup"]') ?? null;
  }
  get #trigger(): HTMLElement | null {
    return this.querySelector<HTMLElement>(':scope > [slot="trigger"]');
  }
  get #parentItem(): CuttleMenuItem | null {
    return this.parentElement instanceof CuttleMenuItem ? this.parentElement : null;
  }
  get #parentMenu(): CuttleMenu | null {
    return this.#parentItem ? ownerOf(this.#parentItem) : null;
  }
  /** The outermost menu. */
  get #root(): CuttleMenu {
    const parent = this.#parentMenu;
    return parent ? parent.#root : this;
  }
  get #parentPanel(): HTMLElement | null {
    const parent = this.#parentMenu;
    return parent ? parent.#panel : null;
  }
  get #covers(): boolean {
    return this.#parentItem !== null && matchMedia(NARROW).matches;
  }
  get #isRtl(): boolean {
    return getComputedStyle(this).direction === "rtl";
  }
  /** The items of this menu, and not those of its submenus. */
  get #items(): readonly CuttleMenuItem[] {
    return [...this.querySelectorAll("*")]
      .filter((element) => element instanceof CuttleMenuItem)
      .filter((item) => ownerOf(item) === this);
  }
  /** Everything that the keyboard goes through. */
  get #stops(): readonly HTMLElement[] {
    const back = this.shadowRoot?.querySelector<HTMLElement>('[part="back"]');
    return [...(back ? [back] : []), ...this.#items.filter(({ disabled }) => !disabled)];
  }

  /** Opens it, and focuses the first item, or the last. */
  show({ focus = "first" }: { readonly focus?: "first" | "last" | "none" } = {}): void {
    if (!this.open) {
      this.open = true;
      this.dispatchEvent(new CustomEvent("cuttle-open"));
    }
    void this.updateComplete.then(() => {
      if (focus !== "none") this.#stops.at(focus === "first" ? 0 : -1)?.focus();
    });
  }
  /** Closes it, with its submenus. */
  close({ focus = true }: { readonly focus?: boolean } = {}): void {
    clearTimeout(this.#timer);
    for (const item of this.#items) submenuOf(item)?.close({ focus: false });
    if (!this.open) return;
    this.open = false;
    // Before the focus: what is hidden cannot get it.
    this.#parentPanel?.removeAttribute("data-covered");
    if (focus) (this.#parentItem ?? this.#trigger)?.focus();
    this.dispatchEvent(new CustomEvent("cuttle-close"));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
    this.open = false;
    void this.#popup.close();
  }

  protected override render(): unknown {
    const parent = this.#parentItem;
    const label = this.label || (parent ? parent.label : (this.#trigger?.textContent.trim() ?? ""));
    return html`<slot name="trigger" @slotchange=${this.#syncTrigger}></slot>
      <div part="popup" popover="manual" role="menu" aria-label=${label} tabindex="-1">
        ${
          this.#covers
            ? html`<button
                part="back"
                type="button"
                role="menuitem"
                tabindex="-1"
                @click=${this.#goBack}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                ${this.backLabel}
              </button>`
            : nothing
        }
        <slot></slot>
      </div>`;
  }

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    for (const item of this.#items) item.tabIndex = -1;
    this.#syncTrigger();
    const parent = this.#parentItem;
    if (parent) parent.expanded = this.open;
    this.#parentPanel?.toggleAttribute("data-covered", this.open && this.#covers);
    if (this.open) this.#popup.open();
    else void this.#popup.close();
  }

  readonly #syncTrigger = (): void => {
    const trigger = this.#trigger;
    trigger?.setAttribute("aria-haspopup", "menu");
    trigger?.setAttribute("aria-expanded", String(this.open));
  };
  readonly #goBack = (event: Event): void => {
    event.stopPropagation();
    this.close();
  };

  /** The item of this menu that an event is about. */
  #itemOf(event: Event): CuttleMenuItem | undefined {
    const item = event.composedPath().find((element) => element instanceof CuttleMenuItem);
    return item && ownerOf(item) === this ? item : undefined;
  }

  readonly #clicked = (event: Event): void => {
    const trigger = this.#trigger;
    if (trigger && event.composedPath().includes(trigger)) {
      if (this.open) this.close();
      else this.show();
      return;
    }
    const item = this.#itemOf(event);
    if (item && !item.disabled) this.#choose(item);
  };

  #choose(item: CuttleMenuItem): void {
    const submenu = submenuOf(item);
    if (submenu) {
      submenu.show();
      return;
    }
    const checkbox = item.type === "checkbox";
    if (checkbox) item.checked = !item.checked;
    const stays = !item.dispatchEvent(
      new CustomEvent("cuttle-select", {
        bubbles: true,
        cancelable: true,
        detail: { value: item.value, checked: checkbox ? item.checked : undefined },
      }),
    );
    // Several checkable items are often changed after each other.
    if (stays || checkbox) return;
    this.#root.close();
  }

  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey) return;
    const trigger = this.#trigger;
    if (trigger && event.composedPath().includes(trigger)) {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      this.show({ focus: event.key === "ArrowDown" ? "first" : "last" });
      return;
    }
    if (!this.open) return;
    const stops = this.#stops;
    const focused = stops.findIndex(
      (stop) => stop.matches(":focus") || stop === this.shadowRoot?.activeElement,
    );
    const item = stops[focused] instanceof CuttleMenuItem ? stops[focused] : undefined;
    const [forward, backward] = this.#isRtl
      ? ["ArrowLeft", "ArrowRight"]
      : ["ArrowRight", "ArrowLeft"];
    if (event.key === "Tab") {
      // Goes on from the trigger, in the order of the page.
      this.#root.close();
      return;
    }
    if (event.key === backward && this.#parentItem) this.close();
    else if (event.key === forward && item && submenuOf(item)) submenuOf(item)?.show();
    else if ((event.key === "Enter" || event.key === " ") && item) this.#choose(item);
    else {
      const texts = stops.map((stop) => (stop instanceof CuttleMenuItem ? stop.label : ""));
      const index =
        indexAfter(event.key, focused, stops.length) ??
        this.#typeahead.find(event.key, { texts, current: focused });
      if (index === undefined) return;
      stops[index]?.focus();
    }
    event.preventDefault();
    event.stopPropagation();
  };

  readonly #focusLeft = (event: FocusEvent): void => {
    const next = event.relatedTarget;
    if (!this.open || this.#parentItem || !(next instanceof Node) || this.contains(next)) return;
    this.close({ focus: false });
  };

  /** The mouse focuses the item under it, and opens its submenu after a moment. */
  readonly #pointerMoved = (event: PointerEvent): void => {
    if (event.pointerType !== "mouse") return;
    const item = this.#itemOf(event);
    if (!item) return;
    const point = { x: event.clientX, y: event.clientY };
    const other = this.#items.find((one) => one.expanded && one !== item);
    const submenu = other && submenuOf(other);
    const panel = submenu ? submenu.#panel : null;
    clearTimeout(this.#timer);
    if (panel && isHeadingTo(panel.getBoundingClientRect(), this.#pointer, point)) {
      this.#timer = setTimeout(() => this.#enter(item), HEADING_MS);
      return;
    }
    this.#pointer = point;
    if (!item.matches(":focus-within") || other) this.#enter(item);
    else if (submenuOf(item) && !item.expanded)
      this.#timer = setTimeout(() => submenuOf(item)?.show({ focus: "none" }), HOVER_MS);
  };
  #enter(item: CuttleMenuItem): void {
    for (const one of this.#items) if (one !== item) submenuOf(one)?.close({ focus: false });
    if (item.disabled) return;
    item.focus({ preventScroll: true });
    if (submenuOf(item))
      this.#timer = setTimeout(() => submenuOf(item)?.show({ focus: "none" }), HOVER_MS);
  }
}

/** The menu that an item is in. */
function ownerOf(item: Element): CuttleMenu | null {
  let element = item.parentElement;
  while (element && !(element instanceof CuttleMenu)) element = element.parentElement;
  return element;
}
/** The submenu of an item. */
function submenuOf(item: CuttleMenuItem): CuttleMenu | null {
  return [...item.children].find((child) => child instanceof CuttleMenu) ?? null;
}
