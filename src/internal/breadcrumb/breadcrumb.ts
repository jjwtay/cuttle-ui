/** The breadcrumb: the way from the start page to this one. */
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

/**
 * One step of a breadcrumb.
 *
 * Slots: the text, `start` for an icon, and `separator` for another sign. Parts: `base` and
 * `separator`.
 */
export class CuttleBreadcrumbItem extends CuttleElement {
  static override shadowRootOptions: ShadowRootInit = { mode: "open", delegatesFocus: true };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    href: {},
    last: { state: true },
  };

  /** Where it leads. */
  declare href: string;
  /** Set by the breadcrumb: the last one is this page. */
  declare last: boolean;

  protected override readonly component = "breadcrumb-item";
  protected override readonly componentStyles = {
    base: `
      :host { display: inline-flex; align-items: center; font-family: var(--cuttle-font-family); }
      [part="base"] {
        display: inline-flex;
        align-items: center;
        gap: 0.25em;
        min-height: 24px; /* So that it is easy to hit. */
        color: inherit;
        text-decoration: none;
      }
      [part="base"]:focus-visible {
        outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
        outline-offset: var(--cuttle-focus-offset);
      }
      [part="separator"] { display: inline-flex; flex: none; color: var(--cuttle-color-on-surface-muted); }
      [part="separator"] svg { width: 1em; height: 1em; fill: none; stroke: currentColor; stroke-width: 2; }
      .sign svg:dir(rtl) { transform: scaleX(-1); }
      .sign { display: inline-flex; }
      ::slotted(svg) { flex: none; width: 1.25em; height: 1.25em; }
      [part="separator"] ::slotted(svg) { width: 1em; height: 1em; }`,
    forcedColors: `a[part="base"] { color: LinkText; }`,
  };

  constructor() {
    super();
    this.href = "";
    this.last = false;
    this.internals.role = "listitem";
  }

  protected override render(): unknown {
    const content = html`<slot name="start"></slot><slot></slot>`;
    return html`${
      this.href
        ? html`<a
            part="base"
            href=${this.href}
            aria-current=${this.last ? "page" : nothing}
            ?data-current=${this.last}
            >${content}</a
          >`
        : html`<span
            part="base"
            aria-current=${this.last ? "page" : nothing}
            ?data-current=${this.last}
            >${content}</span
          >`
    }${
      this.last
        ? nothing
        : html`<span part="separator" aria-hidden="true"
            ><slot name="separator"
              ><span class="sign"
                ><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></span></slot
          ></span>`
    }`;
  }
}

/** A breadcrumb. Slot: `<cuttle-breadcrumb-item>` elements. Part: `base`. */
export class CuttleBreadcrumb extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = { label: {} };

  /** Its name for a screen reader. Default: `Breadcrumb`. */
  declare label: string;

  protected override readonly component = "breadcrumb";
  protected override readonly componentStyles = {
    base: `
      :host { display: block; }
      [part="base"] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        color: var(--cuttle-color-on-surface-muted);
        font-family: var(--cuttle-font-family);
      }`,
    forcedColors: "",
  };

  constructor() {
    super();
    this.label = "Breadcrumb";
  }
  protected override render(): unknown {
    return html`<nav aria-label=${this.label}>
      <div part="base" role="list"><slot @slotchange=${this.#sync}></slot></div>
    </nav>`;
  }
  readonly #sync = (): void => {
    const items = [...this.children].filter((child) => child instanceof CuttleBreadcrumbItem);
    for (const item of items) item.last = item === items.at(-1);
  };
}
