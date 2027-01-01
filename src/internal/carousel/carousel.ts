/** Things beside each other that a finger moves, with arrows and dots for everybody else. */
import { CuttleElement } from "../element.js";
import { icon } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { isCalm } from "../media.js";
import { followDrag } from "../touch/drag.js";
import { CuttleCarouselItem } from "./carousel-item.js";
import { areSamePlaces, nearestPlace, placesOf } from "./places.js";

const base = `
  :host { display: block; }
  [part="base"] { position: relative; color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
  [part="view"] { position: relative; }
  [part="track"] {
    display: flex;
    overflow: auto hidden;
    outline: none;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  [part="track"]::-webkit-scrollbar { display: none; }
  [part="track"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [data-dragging] [part="track"] { cursor: grabbing; scroll-snap-type: none; user-select: none; }
  [part="base"]:not([data-several]) ::slotted(cuttle-carousel-item) { width: 100%; }
  [part~="arrow"], [part~="dot"] {
    all: unset;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  :is([part~="arrow"], [part~="dot"]):focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  [part~="arrow"] { position: absolute; z-index: 1; top: 50%; translate: 0 -50%; }
  [part~="arrow"]:disabled { visibility: hidden; }
  [part~="previous"] { inset-inline-start: 8px; }
  [part~="next"] { inset-inline-end: 8px; }
  .icon:dir(rtl) { transform: scaleX(-1); }
  /* A finger moves it, and an arrow would be in its way. The dots stay. */
  @media (pointer: coarse) { [part~="arrow"] { display: none; } }
  [part="dots"] { display: flex; flex-wrap: wrap; justify-content: center; }
  [part~="dot"] { width: 24px; height: 24px; }
  [part="mark"] { width: 8px; height: 8px; border-radius: 99px; background: var(--cuttle-border-control); }
  [part~="dot-current"] [part="mark"] { background: var(--cuttle-color-primary); }
`;
const forcedColors = `
  [part~="arrow"] { border: 1px solid ButtonBorder; background: ButtonFace; color: ButtonText; }
  [part="mark"] { forced-color-adjust: none; background: ButtonText; }
  [part~="dot-current"] [part="mark"] { background: Highlight; }
`;

/** After this it stands still, in milliseconds. Not every browser says when scrolling has ended. */
const STILL = 120;
/** How far ahead of a quick mouse it looks, in milliseconds. */
const AHEAD = 200;

/**
 * A carousel. It never moves by itself.
 *
 * Slots: `<cuttle-carousel-item>` elements, and `previous-icon` and `next-icon` for other icons.
 * Event: `change` when the reader has gone to another one.
 * Parts: `base`, `view`, `track`, `arrow` with `previous` or `next`, `previous-icon`, `next-icon`, `dots`,
 * `dot`, also `dot-current`, and `mark` in it.
 */
export class CuttleCarousel extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    index: { type: Number, reflect: true },
    several: { type: Boolean, reflect: true },
    label: {},
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    places: { state: true },
    isAtEnd: { state: true },
  };

  /** Which one is at the start. The first one is 0. */
  declare index: number;
  /** Whether several show at the same time. Give the items a width then. */
  declare several: boolean;
  /** Its name for a screen reader. */
  declare label: string;
  /** The name of the arrow to the one before. Default: `Previous`. */
  declare previousLabel: string;
  /** The name of the arrow to the one after. Default: `Next`. */
  declare nextLabel: string;
  /** How far to scroll for each place to stop. */
  declare protected places: readonly number[];

  protected override readonly component = "carousel";
  protected override readonly componentStyles = { base, forcedColors };
  #before = 0;
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** Whether the page has sent it where it goes now. */
  #isSent = false;
  // Not at once: the dots can change its height, and a page that watches its own size gets an error then.
  readonly #sizes = new ResizeObserver(() =>
    requestAnimationFrame(() => this.isConnected && this.#measure()),
  );

  constructor() {
    super();
    this.index = 0;
    this.several = false;
    this.label = "";
    this.previousLabel = "Previous";
    this.nextLabel = "Next";
    this.places = [];
    followDrag(this, {
      axis: "x",
      // A finger scrolls it without our help.
      byFinger: false,
      byMouse: (path) => path.includes(this.#track as EventTarget),
      may: () => {
        this.#before = this.#scrolled;
        return this.places.length > 1;
      },
      move: (way) => {
        this.#base?.toggleAttribute("data-dragging", true);
        this.#scroll(this.#before - way * this.#toward, "instant");
      },
      end: (way, speed) => {
        const to = this.#before - (way + speed * AHEAD) * this.#toward;
        this.#goTo(nearestPlace(this.places, to));
      },
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    void this.updateComplete.then(() => {
      if (!this.isConnected || !this.#track) return;
      this.#sizes.observe(this.#track);
      this.#measure();
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#sizes.disconnect();
    clearTimeout(this.#timer);
  }

  get #base(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="base"]') ?? null;
  }
  get #track(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="track"]') ?? null;
  }
  get #toward(): number {
    return getComputedStyle(this).direction === "rtl" ? -1 : 1;
  }
  /** How far it is scrolled from its start, whatever side that is. */
  get #scrolled(): number {
    return Math.abs(this.#track?.scrollLeft ?? 0);
  }
  get #items(): readonly CuttleCarouselItem[] {
    return [...this.children].filter((child) => child instanceof CuttleCarouselItem);
  }

  /** Focuses what scrolls, so that the arrow keys work. */
  override focus(options?: FocusOptions): void {
    this.#track?.focus(options);
  }
  /** Goes to the one after. */
  next(): void {
    this.#goTo(this.index + 1);
  }
  /** Goes to the one before. */
  previous(): void {
    this.#goTo(this.index - 1);
  }

  #scroll(left: number, behavior: ScrollBehavior): void {
    this.#track?.scrollTo({ left: left * this.#toward, behavior });
  }
  /** The page sends it somewhere, which is no news for the page. */
  #send(place: number, behavior: ScrollBehavior): void {
    if (Math.abs(place - this.#scrolled) < 1) return;
    this.#isSent = true;
    this.#scroll(place, behavior);
  }
  #goTo(index: number): void {
    const place = this.places[Math.max(0, Math.min(index, this.places.length - 1))];
    if (place === undefined) return;
    if (Math.abs(place - this.#scrolled) < 1) this.#rest();
    else this.#scroll(place, isCalm() ? "instant" : "smooth");
  }
  /** Where the items are, after a change of what is in it or of its size. */
  #measure(): void {
    const track = this.#track;
    if (!track) return;
    const [first, ...others] = this.#items.map((item) => item.getBoundingClientRect());
    if (!first) {
      this.places = [];
      return;
    }
    const start = (box: DOMRect): number => (this.#toward > 0 ? box.left : -box.right);
    const starts = [0, ...others.map((box) => start(box) - start(first))];
    const places = placesOf(starts, track.scrollWidth - track.clientWidth);
    if (areSamePlaces(this.places, places)) return;
    this.places = places;
    // It stays at the same one.
    this.#send(places[Math.min(this.index, places.length - 1)] ?? 0, "instant");
  }
  readonly #moved = (): void => {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(this.#rest, STILL);
    const now = nearestPlace(this.places, this.#scrolled);
    for (const [index, dot] of [
      ...(this.shadowRoot?.querySelectorAll('[part~="dot"]') ?? []),
    ].entries()) {
      dot.part.toggle("dot-current", index === now);
      dot.ariaCurrent = index === now ? "true" : null;
    }
  };
  /** It has come to a stop. */
  readonly #rest = (): void => {
    if (!this.isConnected) return;
    this.#base?.removeAttribute("data-dragging");
    const now = nearestPlace(this.places, this.#scrolled);
    const isNews = !this.#isSent && now !== this.index;
    this.#isSent = false;
    this.index = now;
    if (isNews) this.dispatchEvent(new Event("change", { bubbles: true }));
  };

  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.target !== event.currentTarget) return;
    const to = {
      ArrowRight: this.index + this.#toward,
      ArrowLeft: this.index - this.#toward,
      Home: 0,
      End: this.places.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    this.#goTo(to);
  };
  #nameOf(index: number): string {
    const item = this.#items[index];
    const caption = item?.querySelector(':scope > [slot="caption"]')?.textContent.trim();
    return item?.label || caption || String(index + 1);
  }

  protected override render(): unknown {
    const { index, places } = this;
    const last = places.length - 1;
    const arrow = (name: "previous" | "next", label: string, path: string, to: number): unknown =>
      html`<button
        part="arrow ${name}"
        type="button"
        aria-label=${label}
        ?disabled=${to < 0 || to > last}
        @click=${() => this.#goTo(to)}
      >
        ${icon(`${name}-icon`, path)}
      </button>`;
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label || nothing}
      ?data-several=${this.several}
      ?data-still=${last < 1}
    >
      <div part="view">
        <div
          part="track"
          role="list"
          tabindex="0"
          aria-label=${this.label || nothing}
          @scroll=${this.#moved}
          @keydown=${this.#keyPressed}
        >
          <slot @slotchange=${this.#measureSoon}></slot>
        </div>
        ${arrow("previous", this.previousLabel, "M15 6l-6 6 6 6", index - 1)}
        ${arrow("next", this.nextLabel, "M9 6l6 6-6 6", index + 1)}
      </div>
      <div part="dots">
        ${
          last < 1
            ? nothing
            : places.map(
                (_place, at) =>
                  html`<button
                    part="dot ${at === index ? "dot-current" : ""}"
                    type="button"
                    aria-label=${this.#nameOf(at)}
                    aria-current=${at === index ? "true" : nothing}
                    @click=${() => this.#goTo(at)}
                  >
                    <span part="mark"></span>
                  </button>`,
              )
        }
      </div>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has("several")) this.#measure();
    if (!changed.has("index") || this.places.length === 0) return;
    const place = this.places[Math.max(0, Math.min(this.index, this.places.length - 1))] ?? 0;
    if (nearestPlace(this.places, this.#scrolled) === nearestPlace(this.places, place)) return;
    this.#send(place, isCalm() ? "instant" : "smooth");
  }
  readonly #measureSoon = (): void => {
    void this.updateComplete.then(() => this.#measure());
  };
}
