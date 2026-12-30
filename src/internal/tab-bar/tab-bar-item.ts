/** One tab of a tab bar: an icon with a word, that leads to a main page of an app. */
import { Row, rowForcedColors } from "../list/row.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { WIDE } from "./wide.js";

const base = `
  :host { display: flex; flex: 1 1 0; min-width: 0; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    flex: 1 1 auto;
    min-width: 0;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  [part="action"] {
    all: unset;
    box-sizing: border-box;
    display: grid;
    flex: 1 1 auto;
    grid-template: "icon" auto "text" auto / minmax(0, 1fr);
    align-content: center;
    align-items: center;
    justify-items: center;
    min-width: 0;
    border-radius: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [data-disabled] [part="action"] { cursor: default; }
  [part="action"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [part="icon"] { grid-area: icon; display: grid; place-items: center; }
  [part="base"]:not([data-has-start], [data-has-current]) [part="icon"] { display: none; }
  [part="text"] {
    grid-area: text;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* As large as the icon and on top of it, for the badge on its corner. */
  .corner {
    grid-area: icon;
    position: relative;
    width: var(--_icon, 1.5em);
    height: var(--_icon, 1.5em);
    pointer-events: none;
  }
  [part="base"]:not([data-has-end]) .corner { display: none; }
  ::slotted([slot="end"]) {
    position: absolute;
    top: 4px;
    inset-inline-start: calc(100% - 10px);
    translate: 0 -50%;
  }
  ::slotted(svg) { display: block; flex: none; width: var(--_icon, 1.5em); height: var(--_icon, 1.5em); }
  [part="effects"] { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  [part="base"]:not([data-usable]) [part="effects"] { display: none; }
  ${WIDE} {
    :host { flex: 0 1 auto; }
    [part="action"] { grid-template: "icon text end" auto / auto minmax(0, auto) auto; justify-content: center; }
    /* On the icon it would cover the text. */
    .corner { grid-area: end; width: auto; height: auto; }
    ::slotted([slot="end"]) { position: static; translate: none; }
  }
`;

/**
 * One tab of a tab bar. Without `href` it is a button.
 *
 * Slots: the text, `start` for an icon, `current` for another icon while it is the current one, and
 * `end` for a badge. It is on the corner of the icon, and after the text on a wide window. Parts: `base`, `action`, `icon`, `text` and `effects`.
 */
export class CuttleTabBarItem extends Row {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    current: { type: Boolean, reflect: true },
  };

  /** Whether it is the page that is shown. */
  declare current: boolean;

  protected override readonly component = "tab-bar-item";
  protected override readonly componentStyles = { base, forcedColors: rowForcedColors };
  protected override readonly chosenAs = "current";

  constructor() {
    super();
    this.current = false;
  }
  protected override get isButton(): boolean {
    return true;
  }
  protected override get isChosen(): boolean {
    return this.current;
  }
  /** The badge is after the text, so that a screen reader says the text first. */
  protected override renderContent(): unknown {
    const start = html`<slot name="start"></slot>`;
    return html`<span part="icon" @slotchange=${this.slotChanged}
        >${this.current ? html`<slot name="current">${start}</slot>` : start}</span
      ><span part="text"><slot></slot></span
      ><span class="corner"><slot name="end" @slotchange=${this.slotChanged}></slot></span>`;
  }
  protected override renderEnd(): unknown {
    return "";
  }
}
