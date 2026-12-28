/** The accordion: sections that open under their heading. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { CuttleAccordionItem } from "./accordion-item.js";

/** An accordion. Slot: `<cuttle-accordion-item>` elements. Part: `base`. */
export class CuttleAccordion extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    single: { type: Boolean },
  };

  /** Whether opening one closes the others. */
  declare single: boolean;

  protected override readonly component = "accordion";
  protected override readonly componentStyles = {
    base: `:host { display: block; }`,
    forcedColors: "",
  };

  constructor() {
    super();
    this.single = false;
    // The event does not bubble, but every event passes here on its way down.
    this.addEventListener("cuttle-open", this.#opened, { capture: true });
  }

  protected override render(): unknown {
    return html`<div part="base"><slot></slot></div>`;
  }
  readonly #opened = (event: Event): void => {
    if (!this.single || !this.#own(event.target)) return;
    for (const item of this.children)
      if (this.#own(item) && item !== event.target) item.open = false;
  };
  #own(target: EventTarget | null): target is CuttleAccordionItem {
    return target instanceof CuttleAccordionItem && target.parentElement === this;
  }
}
