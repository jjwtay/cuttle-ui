/** The popover: a small box with anything in it, beside the button that opens it. */
import { sideInBar } from "../bar.js";
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { Popup } from "../popup/popup.js";
import type { Align, Side } from "../popup/position.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";
import { flagSlot, shownIn } from "../slots.js";

const base = `
  :host { display: inline-block; vertical-align: middle; }
  ${popupBase}
  [part="popup"] { width: max-content; max-width: min(360px, 100vw - 16px); overflow: visible; }
  [part="popup"]:popover-open { display: flex; flex-direction: column; }
  [part="content"] { flex: 0 1 auto; min-height: 0; overflow: auto; overflow-wrap: anywhere; }
  [part="popup"]:not([data-has-title]) [part="title"] { display: none; }
  [part="arrow"] { position: absolute; display: none; width: 12px; height: 12px; background: inherit; rotate: 45deg; }
  [data-side="top"] [part="arrow"] { left: calc(var(--_anchor-x) - 6px); bottom: -7px; }
  [data-side="bottom"] [part="arrow"] { left: calc(var(--_anchor-x) - 6px); top: -7px; }
  [data-side="left"] [part="arrow"] { top: calc(var(--_anchor-y) - 6px); right: -7px; }
  [data-side="right"] [part="arrow"] { top: calc(var(--_anchor-y) - 6px); left: -7px; }
`;

/**
 * A popover. The page stays usable while it is open.
 *
 * Slots: the content, `trigger` for the button that opens it, and `title`.
 * Events: `cuttle-open` and `cuttle-close`. Parts: `popup`, `title`, `content` and `arrow`.
 */
export class CuttlePopover extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    open: { type: Boolean, reflect: true },
    side: {},
    align: {},
    label: {},
  };

  /** Whether it is open. */
  declare open: boolean;
  /** Where it is, when there is room. Default: `bottom`. */
  declare side: Side;
  /** How it lines up with the button. Default: `start`. */
  declare align: Align;
  /** Its accessible name, when it has no title. Default: the text of the button. */
  declare label: string;

  protected override readonly component = "popover";
  protected override readonly componentStyles = { base, forcedColors: popupForcedColors };
  readonly #popup = new Popup({
    host: this,
    element: () => this.#panel,
    anchor: () => this.#trigger,
    placement: () => ({ side: sideInBar(this, this.side, "bottom"), align: this.align }),
    dismiss: (reason) => this.close({ focus: reason === "escape" }),
  });

  constructor() {
    super();
    this.open = false;
    this.side = "bottom";
    this.align = "start";
    this.label = "";
    this.addEventListener("click", this.#clicked);
    this.addEventListener("focusout", this.#focusLeft);
  }

  get #panel(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="popup"]') ?? null;
  }
  get #trigger(): HTMLElement | null {
    return this.querySelector<HTMLElement>(':scope > [slot="trigger"]');
  }

  /** Opens it, and focuses what has `autofocus` in it, or the popover itself. */
  show(): void {
    if (this.open) return;
    this.open = true;
    this.dispatchEvent(new CustomEvent("cuttle-open"));
    void this.updateComplete.then(() =>
      (this.querySelector<HTMLElement>("[autofocus]") ?? this.#panel)?.focus(),
    );
  }
  /** Closes it. */
  close({ focus = true }: { readonly focus?: boolean } = {}): void {
    if (!this.open) return;
    this.open = false;
    if (focus) this.#trigger?.focus();
    this.dispatchEvent(new CustomEvent("cuttle-close"));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.open = false;
    void this.#popup.close();
  }

  protected override render(): unknown {
    const titled = this.querySelector(':scope > [slot="title"]') !== null;
    return html`<slot name="trigger" @slotchange=${this.#syncTrigger}></slot>
      <div
        part="popup"
        popover="manual"
        role="dialog"
        aria-labelledby=${titled && !this.label ? "title" : nothing}
        aria-label=${titled && !this.label ? nothing : this.label || (this.#trigger?.textContent.trim() ?? "")}
        tabindex="-1"
      >
        <div part="title" id="title">
          <slot name="title" @slotchange=${this.#titleChanged}></slot>
        </div>
        <div part="content"><slot></slot></div>
        <span part="arrow"></span>
      </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#syncTrigger();
    if (this.open) this.#popup.open();
    else void this.#popup.close();
  }

  readonly #titleChanged = (event: Event): void => {
    flagSlot(event, this.#panel);
    this.requestUpdate();
  };
  readonly #syncTrigger = (): void => {
    const trigger = this.#trigger;
    trigger?.setAttribute("aria-haspopup", "dialog");
    trigger?.setAttribute("aria-expanded", String(this.open));
  };
  readonly #clicked = (event: Event): void => {
    const trigger = this.#trigger;
    if (!trigger || !event.composedPath().includes(trigger)) return;
    if (this.open) this.close();
    else this.show();
  };
  readonly #focusLeft = ({ relatedTarget: next }: FocusEvent): void => {
    if (this.open && next instanceof Node && !shownIn(this, next)) this.close({ focus: false });
  };
}
