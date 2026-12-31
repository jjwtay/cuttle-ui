/** A sheet at the bottom of a page, which a finger drags to another height. The page stays usable. */
import { animationsEnded } from "../animations.js";
import { closeButton, closeButtonBase } from "../close-button.js";
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { SAFE } from "../safe-area.js";
import { flagSlot } from "../slots.js";
import { BAR_BOTTOM } from "../tab-bar/room.js";
import { followDrag } from "../touch/drag.js";
import type { Path } from "../touch/drag.js";
import { cssOf, nearestTo, pixelsOf, stopsFrom } from "./stops.js";

const base = `
  :host { position: fixed; z-index: 20; inset: 0 0 ${BAR_BOTTOM}; display: block; pointer-events: none; }
  ${closeButtonBase}
  [part="base"] {
    box-sizing: border-box;
    position: absolute;
    inset: auto 0 0;
    display: flex;
    flex-direction: column;
    height: min(var(--_height), 100%);
    min-height: 56px;
    margin-inline: auto;
    overflow: clip;
    background: var(--cuttle-color-surface-raised);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    pointer-events: auto;
    touch-action: pinch-zoom;
  }
  [part="base"]:not([data-state]) { display: none; }
  [part="handle"] {
    all: unset;
    box-sizing: border-box;
    display: grid;
    flex: none;
    align-self: center;
    place-items: center;
    width: 96px;
    height: 28px;
    cursor: grab;
    -webkit-tap-highlight-color: transparent;
  }
  [part="handle"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [part="grip"] { width: 40px; height: 4px; border-radius: 99px; background: var(--cuttle-border-control); }
  [part="header"] { position: relative; flex: none; }
  [part="title"] { margin: 0; overflow-wrap: anywhere; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="header"],
  [part="base"]:not([data-has-title]) [part="title"],
  [part="base"]:not([data-has-description]) [part="description"] { display: none; }
  [part="content"] {
    flex: 1 1 auto;
    min-height: 0;
    padding-bottom: ${SAFE.bottom};
    overflow: hidden auto;
    overscroll-behavior: contain;
    touch-action: pan-y pinch-zoom;
  }
  [data-dragging] { cursor: grabbing; user-select: none; }
  [data-dragging][part="base"] { transition: none; }
  @keyframes sheet-slide { from { translate: 0 100%; } }
`;
const forcedColors = `
  [part="base"] { border: 1px solid CanvasText; border-bottom: 0; }
  [part="grip"] { background: ButtonText; forced-color-adjust: none; }
  [part="close"] { color: ButtonText; }
`;

const STOPS = "20 50 95";
/** Less than this of the content is hardly in view, in pixels. */
const LITTLE = 80;
/** How far ahead of a quick finger it looks, in milliseconds. */
const AHEAD = 160;
/** It never gets smaller than this under a finger, in pixels. */
const LEAST = 28;

/** Why a reader closes a sheet. */
export type SheetCloseReason = "drag" | "escape" | "button";

/**
 * A sheet. With `position: absolute` it stays in the part of the page that it is in.
 *
 * Slots: the content, `title`, `description`, and `close-icon` for another icon.
 * Events: `change` when the reader has put it at another height. `cuttle-open` when it is open.
 * `cuttle-close` when the reader closes it, with `detail.reason`. Calling `preventDefault()` on it
 * keeps it open. `cuttle-closed` when it is gone.
 * Parts: `base`, `handle`, `grip`, `header`, `title`, `description`, `close`, `close-icon` and
 * `content`.
 */
export class CuttleSheet extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    open: { type: Boolean, reflect: true },
    stops: {},
    height: { reflect: true },
    closable: { type: Boolean },
    label: {},
    handleLabel: { attribute: "handle-label" },
    closeLabel: { attribute: "close-label" },
  };

  /** Whether it is open. */
  declare open: boolean;
  /**
   * The heights that it stops at, from low to high: percentages of the window, or pixels such as
   * `96px`. Default: `20 50 95`.
   */
  declare stops: string;
  /** The one of them that it is at. Default: the second, or the only one. */
  declare height: string;
  /** Whether the reader can close it: with a cross, with Escape, and by dragging it down. */
  declare closable: boolean;
  /** Its accessible name, when it has no title. */
  declare label: string;
  /** The name of the handle. Default: `Height`. */
  declare handleLabel: string;
  /** The name of the button with a cross. Default: `Close`. */
  declare closeLabel: string;

  protected override readonly component = "sheet";
  protected override readonly componentStyles = { base, forcedColors };
  #before = 0;

  constructor() {
    super();
    this.open = false;
    this.stops = STOPS;
    this.height = "";
    this.closable = false;
    this.label = "";
    this.handleLabel = "Height";
    this.closeLabel = "Close";
    this.addEventListener("keydown", this.#keyPressed);
    followDrag(this, {
      axis: "y",
      // In the content a mouse selects text.
      byMouse: (path) => !this.#isInContent(path),
      may: (way, path) => {
        if (this.#isInContent(path) && this.#scrolls(way, path)) return false;
        this.#before = this.#base?.offsetHeight ?? 0;
        return true;
      },
      move: (way) => {
        const height = Math.max(LEAST, Math.min(this.#before - way, this.offsetHeight));
        this.#base?.toggleAttribute("data-dragging", true);
        this.#base?.style.setProperty("--_height", `${height}px`);
      },
      end: (way, speed) => this.#letGo(this.#before - way - speed * AHEAD),
    });
  }

  get #base(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="base"]') ?? null;
  }
  get #content(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="content"]') ?? null;
  }
  get #heights(): readonly string[] {
    const stops = stopsFrom(this.stops);
    return stops.length > 0 ? stops : stopsFrom(STOPS);
  }
  get #at(): number {
    return Math.max(0, this.#heights.indexOf(this.height));
  }
  #isInContent(path: Path): boolean {
    const content = this.#content;
    return content !== null && path.includes(content);
  }
  /** Whether the content scrolls with this movement, so that the sheet stays. */
  #scrolls(way: number, path: Path): boolean {
    if (way < 0) return this.#at === this.#heights.length - 1;
    const inner = path.slice(0, path.indexOf(this));
    return inner.some((one) => one instanceof Element && one.scrollTop > 0);
  }

  /** Focuses its first button. It does not do that when it opens, because the page stays usable. */
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>("button")?.focus(options);
  }
  /** Opens it. */
  show(): void {
    this.open = true;
  }
  /** Closes it, without asking the page. */
  close(): void {
    this.open = false;
  }

  #letGo(height: number): void {
    const element = this.#base;
    if (!element) return;
    element.removeAttribute("data-dragging");
    const [stops, room] = [this.#heights, this.offsetHeight];
    const lowest = pixelsOf(stops[0] ?? "", room);
    if (this.closable && height < lowest / 2) this.#request("drag");
    this.#goTo(nearestTo(height, stops, room));
    // Also when it is where it was before.
    element.style.setProperty("--_height", cssOf(this.height));
  }
  /** The reader puts it at another height. */
  #goTo(index: number): void {
    const height = this.#heights[Math.max(0, Math.min(index, this.#heights.length - 1))];
    if (height === undefined || height === this.height) return;
    this.height = height;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
  #request(reason: SheetCloseReason): void {
    const event = new CustomEvent("cuttle-close", { cancelable: true, detail: { reason } });
    if (this.dispatchEvent(event)) this.open = false;
  }

  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.key === "Escape" && this.closable) {
      event.preventDefault();
      this.#request("escape");
    }
  };
  readonly #handleKeyPressed = (event: KeyboardEvent): void => {
    const to = {
      ArrowUp: this.#at + 1,
      ArrowDown: this.#at - 1,
      Home: 0,
      End: this.#heights.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    this.#goTo(to);
  };
  readonly #focused = (): void => {
    if ((this.#content?.clientHeight ?? LITTLE) < LITTLE) this.#goTo(this.#at + 1);
  };

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    const stops = this.#heights;
    if (stops.includes(this.height)) return;
    const [wanted] = stopsFrom(this.height);
    const room = this.offsetHeight || window.innerHeight;
    const index = wanted ? nearestTo(pixelsOf(wanted, room), stops, room) : 1;
    this.height = stops[Math.min(index, stops.length - 1)] ?? "";
  }
  protected override render(): unknown {
    const stops = this.#heights;
    return html`<section
      part="base"
      aria-labelledby=${this.label ? nothing : "title"}
      aria-label=${this.label || nothing}
      ?data-closable=${this.closable}
    >
      ${
        stops.length > 1
          ? html`<button
                part="handle"
                type="button"
                aria-label=${this.handleLabel}
                aria-describedby="now"
                @click=${() => this.#goTo((this.#at + 1) % stops.length)}
                @keydown=${this.#handleKeyPressed}
              >
                <span part="grip"></span></button
              ><span id="now" hidden>${this.#at + 1} / ${stops.length}</span>`
          : nothing
      }
      <div part="header">
        <h2 part="title" id="title">
          <slot name="title" @slotchange=${this.#slotChanged}></slot>
        </h2>
        <div part="description">
          <slot name="description" @slotchange=${this.#slotChanged}></slot>
        </div>
        ${this.closable ? closeButton(this.closeLabel, () => this.#request("button")) : nothing}
      </div>
      <div part="content" @focusin=${this.#focused}><slot></slot></div>
    </section>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const element = this.#base;
    if (!element) return;
    if (!element.hasAttribute("data-dragging"))
      element.style.setProperty("--_height", cssOf(this.height));
    if (!changed.has("open")) return;
    if (this.open) {
      const isNew = element.dataset["state"] !== "open";
      element.dataset["state"] = "open";
      if (isNew) this.dispatchEvent(new CustomEvent("cuttle-open"));
    } else if (element.dataset["state"] === "open") void this.#leave(element);
  }
  async #leave(element: HTMLElement): Promise<void> {
    element.dataset["state"] = "closing";
    await animationsEnded(element);
    if (this.open) return;
    delete element.dataset["state"];
    this.dispatchEvent(new CustomEvent("cuttle-closed"));
  }
  readonly #slotChanged = (event: Event): void => flagSlot(event, this.#base);
}
