/** The place in the window where toasts appear. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { SAFE } from "../safe-area.js";
import { BAR_BOTTOM } from "../tab-bar/room.js";

/** A bar with tabs has the line at the bottom of a phone behind it. */
const BOTTOM = `max(${SAFE.bottom}, ${BAR_BOTTOM})`;

const base = `
  :host { display: contents; }
  [part="base"] {
    box-sizing: border-box;
    position: fixed;
    inset: auto;
    display: none;
    flex-direction: column;
    gap: 8px;
    width: max-content;
    max-width: min(420px, 100vw - 32px - 2 * ${SAFE.inline});
    max-height: calc(100dvh - 32px - ${SAFE.top} - ${BOTTOM});
    margin: 0;
    padding: 0;
    overflow: visible;
    border: 0;
    background: transparent;
    pointer-events: none;
  }
  [part="base"]:popover-open { display: flex; }
  [data-placement^="top"] { top: calc(16px + ${SAFE.top}); }
  [data-placement^="bottom"] { bottom: calc(16px + ${BOTTOM}); }
  [data-placement$="start"] { inset-inline-start: calc(16px + ${SAFE.inline}); }
  [data-placement$="end"] { inset-inline-end: calc(16px + ${SAFE.inline}); }
  [data-placement="top"], [data-placement="bottom"] { left: 50%; transform: translateX(-50%); }
`;

/** Where toasts appear. */
export type ToastPlacement =
  | "top-start"
  | "top"
  | "top-end"
  | "bottom-start"
  | "bottom"
  | "bottom-end";

/**
 * Shows the `<cuttle-toast>` elements in it above the page. Part: `base`.
 */
export class CuttleToaster extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    placement: {},
    label: {},
  };

  /** Default: `bottom-end`. */
  declare placement: ToastPlacement;
  /** The accessible name of the place. Default: `Notifications`. */
  declare label: string;

  protected override readonly component = "toaster";
  protected override readonly componentStyles = { base, forcedColors: "" };

  constructor() {
    super();
    this.placement = "bottom-end";
    this.label = "Notifications";
  }

  protected override render(): unknown {
    return html`<div
      part="base"
      popover="manual"
      role="region"
      aria-label=${this.label}
      data-placement=${this.placement}
    >
      <slot @slotchange=${this.#toastsChanged}></slot>
    </div>`;
  }

  /** Shown again for each toast, so that it is above a dialog that was opened since. */
  readonly #toastsChanged = (event: Event): void => {
    const element = this.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    const toasts = (event.target as HTMLSlotElement).assignedElements();
    if (element?.matches(":popover-open")) element.hidePopover();
    if (toasts.length > 0) element?.showPopover();
  };
}
