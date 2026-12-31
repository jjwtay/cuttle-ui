/** The tooltip: a short text about what the mouse is on, or what has the keyboard focus. */
import { sideInBar } from "../bar.js";
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { Popup } from "../popup/popup.js";
import type { Side } from "../popup/position.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";

const base = `
  :host { display: inline-block; vertical-align: middle; }
  ${popupBase}
  [part="popup"] { width: max-content; max-width: min(320px, 100vw - 16px); overflow: visible; overflow-wrap: anywhere; }
  [part="arrow"] { position: absolute; display: none; width: 10px; height: 10px; background: inherit; rotate: 45deg; }
  [data-side="top"] [part="arrow"] { left: calc(var(--_anchor-x) - 5px); bottom: -5px; }
  [data-side="bottom"] [part="arrow"] { left: calc(var(--_anchor-x) - 5px); top: -5px; }
  [data-side="left"] [part="arrow"] { top: calc(var(--_anchor-y) - 5px); right: -5px; }
  [data-side="right"] [part="arrow"] { top: calc(var(--_anchor-y) - 5px); left: -5px; }
`;

/** Time to move the mouse from what it is about to the tooltip itself. */
const LEAVE_MS = 150;

/**
 * A tooltip for the element in it.
 *
 * Slots: the element that it is about, and `content` for a text with markup.
 * Parts: `popup` and `arrow`.
 */
export class CuttleTooltip extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    content: {},
    side: {},
    delay: { type: Number },
  };

  /** The text. */
  declare content: string;
  /** Where it is, when there is room. Default: `top`. */
  declare side: Side;
  /** How long the mouse has to stay before it opens, in milliseconds. Default: 300. */
  declare delay: number;

  protected override readonly component = "tooltip";
  protected override readonly componentStyles = { base, forcedColors: popupForcedColors };
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** The description that it gave to the element, to take it back later. */
  #described: Element | undefined;
  readonly #popup = new Popup({
    host: this,
    element: () => this.shadowRoot?.querySelector<HTMLElement>('[part="popup"]') ?? null,
    anchor: () => this.#subject ?? null,
    placement: () => ({ side: sideInBar(this, this.side, "top"), align: "center" }),
    dismiss: () => this.hide(),
  });

  constructor() {
    super();
    this.content = "";
    this.side = "top";
    this.delay = 300;
    this.addEventListener("pointerenter", this.#entered);
    this.addEventListener("pointerleave", this.#left);
    this.addEventListener("focusin", this.#focused);
    this.addEventListener("focusout", this.#left);
    this.addEventListener("pointerdown", () => this.hide());
  }

  get #subject(): Element | undefined {
    return [...this.children].find(({ slot }) => slot === "");
  }

  /** What it says. */
  get #text(): string {
    return this.content || (this.querySelector('[slot="content"]')?.textContent.trim() ?? "");
  }

  /** Shows it now, unless it has nothing to say. */
  show(): void {
    clearTimeout(this.#timer);
    if (!this.#text) return;
    this.#popup.open();
  }
  /** Hides it. */
  hide(): void {
    clearTimeout(this.#timer);
    void this.#popup.close();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.hide();
  }

  protected override render(): unknown {
    return html`<slot @slotchange=${this.#describe}></slot>
      <div part="popup" popover="manual" role="tooltip">
        <slot name="content">${this.content}</slot>
        <span part="arrow"></span>
      </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#describe();
  }

  /** For a screen reader, which does not see the popup. */
  readonly #describe = (): void => {
    const subject = this.#subject;
    if (this.#described !== subject) this.#described?.removeAttribute("aria-description");
    if (!subject || (subject.hasAttribute("aria-description") && this.#described !== subject))
      return;
    this.#described = subject;
    subject.setAttribute("aria-description", this.#text);
  };

  readonly #entered = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.show(), this.#popup.isOpen ? 0 : this.delay);
  };
  readonly #focused = (event: Event): void => {
    // The element that has it can be inside a component.
    const [target] = event.composedPath();
    if (target instanceof Element && target.matches(":focus-visible")) this.show();
  };
  readonly #left = (): void => {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.hide(), LEAVE_MS);
  };
}
