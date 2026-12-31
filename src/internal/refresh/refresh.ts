/** Something that loads again when a finger pulls it down from its top. */
import { CuttleElement } from "../element.js";
import { icon } from "../icon.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { followDrag } from "../touch/drag.js";
import type { Path } from "../touch/drag.js";

/** From where letting go loads again, in pixels. */
const ENOUGH = 64;
/** It gets heavier the further it goes, and never goes further than this. */
const MOST = 130;
const SOFT = 160;

const base = `
  :host { display: block; }
  [part="base"] {
    --_y: 0px;
    --_turn: 0;
    position: relative;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  /* A theme says with this whether the content goes down too, to make room. */
  [data-pulled] [part="content"] { translate: 0 calc(var(--_moves, 0) * var(--_y)); }
  [part="sign"] {
    position: absolute;
    z-index: 1;
    inset: 0 0 auto;
    display: grid;
    justify-items: center;
    overflow: clip;
    overflow-clip-margin: 24px;
    pointer-events: none;
  }
  [part="base"]:not([data-pulled]) [part="sign"] { visibility: hidden; }
  [part="circle"] {
    display: grid;
    place-items: center;
    translate: 0 calc(var(--_y) - 100% - 8px);
  }
  [part="icon"] { rotate: calc(var(--_turn) * 270deg); }
  /* Only for the keyboard and a screen reader, until it has the focus. */
  [part="button"] {
    all: unset;
    box-sizing: border-box;
    position: absolute;
    z-index: 2;
    inset-block-start: 4px;
    inset-inline-start: 4px;
    cursor: pointer;
  }
  [part="button"]:not(:focus), [part="status"] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part="button"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  [data-dragging] :is([part="content"], [part="circle"]) { transition: none; }
`;
const forcedColors = `
  [part="circle"] { border: 1px solid CanvasText; background: Canvas; color: CanvasText; }
  [part="button"]:focus { border: 1px solid ButtonBorder; background: ButtonFace; color: ButtonText; }
`;

/**
 * Goes around a list, or a whole page. A finger pulls it down from the top, and then it asks the
 * page to load again. Give a mouse a button of your own that calls `refresh()`.
 *
 * Slots: the content, and `icon`. Event: `cuttle-refresh`. It is `loading` from then on, until the
 * page sets that to false.
 * Parts: `base`, `content`, `sign`, `circle`, `icon`, `button` and `status`.
 */
export class CuttleRefresh extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    loading: { type: Boolean, reflect: true },
    disabled: { type: Boolean },
    mouse: { type: Boolean },
    label: {},
    loadingLabel: { attribute: "loading-label" },
    updatedLabel: { attribute: "updated-label" },
    news: { state: true },
  };

  /** Whether it loads now. Set it to false when the new content is there. */
  declare loading: boolean;
  /** Whether it cannot be pulled. */
  declare disabled: boolean;
  /** Whether a mouse can pull it too. The reader cannot select its text with a mouse then. */
  declare mouse: boolean;
  /** The name of the button for the keyboard. Default: `Refresh`. */
  declare label: string;
  /** What a screen reader hears while it loads. Default: `Loading`. */
  declare loadingLabel: string;
  /** What a screen reader hears after that. Default: `Updated`. */
  declare updatedLabel: string;
  /** What a screen reader hears now. */
  declare protected news: string;

  protected override readonly component = "refresh";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.loading = false;
    this.disabled = false;
    this.mouse = false;
    this.label = "Refresh";
    this.loadingLabel = "Loading";
    this.updatedLabel = "Updated";
    this.news = "";
    followDrag(this, {
      axis: "y",
      byMouse: () => this.mouse,
      may: (way, path) => way > 0 && !this.disabled && !this.loading && isAtTop(path),
      move: (way) => {
        this.#base?.toggleAttribute("data-dragging", true);
        this.#put(way <= 0 ? 0 : MOST * (1 - Math.exp(-way / SOFT)));
      },
      end: () => {
        const isEnough = this.#base?.hasAttribute("data-far") ?? false;
        this.#base?.removeAttribute("data-dragging");
        this.#put(0);
        if (isEnough) this.refresh();
      },
    });
  }

  get #base(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="base"]') ?? null;
  }
  /** Focuses the button for the keyboard, which shows then. */
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>('[part="button"]')?.focus(options);
  }
  /** Asks the page to load again, as pulling does. */
  refresh(): void {
    if (this.loading || this.disabled) return;
    this.loading = true;
    this.#put(ENOUGH);
    this.dispatchEvent(new CustomEvent("cuttle-refresh"));
  }

  #put(y: number): void {
    const element = this.#base;
    element?.style.setProperty("--_y", `${y}px`);
    element?.style.setProperty("--_turn", String(Math.min(1, y / ENOUGH)));
    element?.toggleAttribute("data-pulled", y > 0);
    element?.toggleAttribute("data-far", y >= ENOUGH);
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (!changed.has("loading")) return;
    if (this.loading) this.news = this.loadingLabel;
    else if (changed.get("loading") === true) this.news = this.updatedLabel;
  }
  protected override render(): unknown {
    return html`<div part="base" ?data-loading=${this.loading} aria-busy=${this.loading}>
      <button
        part="button"
        type="button"
        ?hidden=${this.disabled}
        aria-disabled=${this.loading}
        @click=${() => this.refresh()}
      >
        ${this.label}
      </button>
      <div part="sign">
        <div part="circle">${icon("icon", "M20 11a8 8 0 1 0-1.5 5.5M20 4.5V11h-6.5")}</div>
      </div>
      <div part="content"><slot></slot></div>
      <div part="status" role="status">${this.news}</div>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has("loading")) this.#put(this.loading ? ENOUGH : 0);
  }
}

/** Whether everything that scrolls, from what the finger is on to the page, is at its top. */
const isAtTop = (path: Path): boolean =>
  path.every((one) => !(one instanceof Element) || one.scrollTop <= 0);
