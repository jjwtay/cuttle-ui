/** A group of commands in a ribbon, that can become one button. */
import { CuttleElement } from "../element.js";
import { icon } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { CuttlePopover } from "../popover/popover.js";
import { Roving } from "../roving.js";
import { commandsOf } from "../toolbar/stops.js";
import type { Level } from "./fit.js";
import { isInLine } from "./layout.js";

const base = `
  :host { display: flex; flex: none; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  /* Six half rows: a small command is two of them, and a large one all. */
  [part="content"] { display: grid; grid-auto-flow: column; grid-template-rows: repeat(6, calc(var(--_row) / 2)); }
  /* The button in a menu is what shows, so it is as high as itself. */
  ::slotted(:is(cuttle-menu, cuttle-popover)) { display: contents; }
  ::slotted(:not(cuttle-ribbon-item, cuttle-menu, cuttle-popover, div)) { grid-row: span 6; align-self: center; }
  /* A row of fields or small buttons. Two of them lie under each other. */
  ::slotted(div) { display: flex; grid-row: span 3; align-items: center; }
  ::slotted(div:nth-of-type(odd)) { align-self: end; margin-block-end: 2px; }
  ::slotted(div:nth-of-type(even)) { align-self: start; margin-block-start: 2px; }
  [part="caption"] { position: relative; white-space: nowrap; text-align: center; }

  [data-line] { flex-direction: row; align-items: center; --_short: 0px; }
  [data-line] [part="content"] { display: flex; align-items: center; }
  [data-line] ::slotted(div) { align-self: center; margin: 0; }
  [data-line] [part="label"] { display: none; }

  /* One step smaller: icons without their text. In one line that is for the large ones too. */
  [data-level="1"] { --_short: 0px; }
  [data-line][data-level="1"] { --_shorter: 0px; }
  /* The smallest: one button for the group. Before that it says how wide it would be. */
  [part="base"]:not([data-level="2"]) > cuttle-popover { position: absolute; visibility: hidden; }
  [data-level="2"] > :is([part="content"], [part="caption"]) { display: none; }
  /* That button always has its text, and so do the commands when it opens. */
  cuttle-popover { --_short: initial; --_shorter: initial; }
  cuttle-popover::part(popup) { max-width: calc(100vw - 16px); }
`;

/**
 * A group of commands in a tab of a ribbon.
 *
 * Slots: the commands, fields, and a `<div>` for a row of small ones, of which two lie under each
 * other. `icon` is for when it is one button, and `more-icon` for the button in its corner.
 *
 * Events: `cuttle-more` for the button in its corner, and `cuttle-open` and `cuttle-close` when it is
 * one button. Parts: `base`, `content`, `caption`, `label`, `more`, `more-icon`, `trigger` and
 * `popup`. The bases of the two buttons are `more-base` and `trigger-base`.
 */
export class CuttleRibbonGroup extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    keep: { type: Boolean, reflect: true },
    moreLabel: { attribute: "more-label" },
  };

  /** Its name. */
  declare label: string;
  /** Whether it is the last to get smaller. */
  declare keep: boolean;
  /** What the button in its corner does, such as opening a dialog. Without it there is none. */
  declare moreLabel: string;

  protected override readonly component = "ribbon-group";
  protected override readonly componentStyles = { base, forcedColors: "" };
  #level: Level = 0;
  /** The keyboard in it while it is open. */
  readonly keys = new Roving(() => [...commandsOf(this), ...this.#moreIn("cuttle-popover")]);

  constructor() {
    super();
    this.label = "";
    this.keep = false;
    this.moreLabel = "";
    this.internals.role = "group";
  }

  get #base(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="base"]') ?? null;
  }
  get #popover(): CuttlePopover | null {
    return this.shadowRoot?.querySelector("cuttle-popover") ?? null;
  }
  #moreIn(selector: string): readonly HTMLElement[] {
    return [...(this.shadowRoot?.querySelectorAll<HTMLElement>(`${selector} [part="more"]`) ?? [])];
  }

  /** How small it is. The tab around it decides, in the same moment as it measures. */
  get level(): Level {
    return this.#level;
  }
  set level(level: Level) {
    this.#level = level;
    if (this.#base) this.#base.dataset["level"] = String(level);
    // What the page has in it goes to the first slot that takes it.
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>("#here");
    if (slot) slot.name = level === 2 ? "elsewhere" : "";
  }
  /** Whether it is one button, and shows its commands. */
  get isOpen(): boolean {
    return this.#popover?.open ?? false;
  }
  /** How wide it is as one button. */
  get narrowest(): number {
    const [around, button] = [this.#base, this.#popover];
    if (!around || !button) return 0;
    const style = getComputedStyle(around);
    return [
      style.paddingLeft,
      style.paddingRight,
      style.borderLeftWidth,
      style.borderRightWidth,
    ].reduce((sum, size) => sum + Number.parseFloat(size), button.getBoundingClientRect().width);
  }
  /** What the keyboard goes through in the ribbon. */
  get stops(): readonly HTMLElement[] {
    if (this.level < 2) return [...commandsOf(this), ...this.#moreIn('[part="caption"]')];
    const trigger = this.shadowRoot?.querySelector<HTMLElement>('[part="trigger"]');
    return trigger ? [trigger] : [];
  }

  protected override render(): unknown {
    this.internals.ariaLabel = this.label;
    return html`<div part="base" data-level=${this.#level} ?data-line=${isInLine(this)}>
      <div part="content"><slot id="here" name=${this.#level === 2 ? "elsewhere" : ""}></slot></div>
      <div part="caption"><span part="label">${this.label}</span>${this.#more()}</div>
      <cuttle-popover
        label=${this.label}
        exportparts="popup"
        @cuttle-open=${this.#opened}
        @cuttle-close=${this.#closed}
      >
        <cuttle-ribbon-item
          slot="trigger"
          part="trigger"
          exportparts="base: trigger-base, label: trigger-label"
          large
          ><slot name="icon" slot="start"></slot>${this.label}</cuttle-ribbon-item
        >
        <div part="content"><slot></slot></div>
        ${this.#more()}
      </cuttle-popover>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.shadowRoot?.querySelector<CuttleElement>("cuttle-ribbon-item")?.requestUpdate();
  }
  #more(): unknown {
    if (!this.moreLabel) return nothing;
    return html`<cuttle-button
      part="more"
      exportparts="base: more-base"
      size="extra-small"
      variant="text"
      icon-only
      aria-label=${this.moreLabel}
      title=${this.moreLabel}
      @click=${() => this.dispatchEvent(new CustomEvent("cuttle-more"))}
      >${icon("more-icon", "M4 9V4h5M20 11v9h-9M20 20L9 9")}</cuttle-button
    >`;
  }

  readonly #opened = (): void => {
    this.dispatchEvent(new CustomEvent("cuttle-open"));
    const enter = (): void => {
      this.keys.sync();
      this.keys.current?.focus();
    };
    // After the popover, which takes the focus itself.
    void this.#popover?.updateComplete.then(() => queueMicrotask(enter));
  };
  readonly #closed = (): void => {
    this.dispatchEvent(new CustomEvent("cuttle-close"));
  };
}
