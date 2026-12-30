/** The drawer: a panel at one side of the window. */
import type { PropertyOptions } from "../lit.js";
import { SAFE } from "../safe-area.js";
import { Modal, modalBase, modalForcedColors } from "./modal.js";

const base = `
  ${modalBase}
  dialog { inset: 0; padding: 0; overflow: hidden; }
  /* It goes up to the edges of the screen, and what is in it does not. */
  [part="panel"] {
    position: absolute;
    margin: 0;
    padding-block: ${SAFE.top} ${SAFE.bottom};
    padding-inline: ${SAFE.inline};
  }
  [data-side="start"] [part="panel"] { padding-inline-end: 0; }
  [data-side="end"] [part="panel"] { padding-inline-start: 0; }
  [data-side="top"] [part="panel"] { padding-bottom: 0; }
  [data-side="bottom"] [part="panel"] { padding-top: 0; }
  [part="header"], [part="actions"] { flex: none; }
  /* So that a button in its corner keeps away too. */
  [part="header"] { position: relative; }
  [part="content"] { flex: 1 1 auto; overflow-y: auto; }
  [data-side="start"], [data-side="end"] { --_from: var(--_away) 0; }
  [data-side="start"] { --_away: -100%; }
  [data-side="end"], [data-side="start"]:dir(rtl) { --_away: 100%; }
  [data-side="end"]:dir(rtl) { --_away: -100%; }
  [data-side="start"] [part="panel"] { inset-block: 0; inset-inline-start: 0; }
  [data-side="end"] [part="panel"] { inset-block: 0; inset-inline-end: 0; }
  :is([data-side="start"], [data-side="end"]) [part="panel"] { width: min(var(--_width, 320px) + ${SAFE.inline}, 100vw - 48px); }
  [data-side="top"] { --_from: 0 -100%; }
  [data-side="bottom"] { --_from: 0 100%; }
  [data-side="top"] [part="panel"] { inset: 0 0 auto; }
  [data-side="bottom"] [part="panel"] { inset: auto 0 0; }
  :is([data-side="top"], [data-side="bottom"]) [part="panel"] { max-height: calc(100dvh - 48px); }
  /* Beside the page: only the panel takes clicks, and it lies above sticky parts of the page. */
  [data-beside] { z-index: 1000; pointer-events: none; }
  [data-beside] [part="panel"] { pointer-events: auto; }
  [data-beside] [part="scrim"] { display: none; }
  @keyframes drawer-slide { from { translate: var(--_from); } }
  @keyframes drawer-fade { from { opacity: 0; } }
`;

/** The side of the window. `start` is the left one, except in a language that starts at the right. */
export type DrawerSide = "start" | "end" | "top" | "bottom";

/**
 * A drawer. It works as a dialog does. With `non-modal`, the page beside it stays usable.
 *
 * Slots: the content, `title`, `description` and `actions`, and `close-icon` for another icon.
 * Events: `cuttle-open` when it is open. `cuttle-close` when the reader closes it, with `detail.reason`. Calling
 * `preventDefault()` on it keeps it open. `cuttle-closed` when it is gone.
 * Parts: those of the dialog.
 */
export class CuttleDrawer extends Modal {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    side: {},
    nonModal: { type: Boolean, attribute: "non-modal" },
  };

  /** Default: `end`. */
  declare side: DrawerSide;
  /** Whether the page beside it stays usable. Set it before it opens. */
  declare nonModal: boolean;

  protected override readonly component = "drawer";
  protected override readonly componentStyles = { base, forcedColors: modalForcedColors };

  constructor() {
    super();
    this.side = "end";
    this.nonModal = false;
  }
  protected override get blocksPage(): boolean {
    return !this.nonModal;
  }
  protected override get place(): DrawerSide {
    return this.side;
  }
}
