/** The dialog: a box in the middle of the window. */
import { Modal, modalBase, modalForcedColors } from "./modal.js";

export type { DialogCloseReason } from "./modal.js";

/**
 * A modal dialog.
 *
 * Slots: the content, `title`, `description` and `actions`.
 * Events: `cuttle-open` when it is open. `cuttle-close` when the reader closes it, with `detail.reason`. Calling
 * `preventDefault()` on it keeps the dialog open. `cuttle-closed` when it is gone.
 * Parts: `base`, `scrim`, `panel`, `header`, `title`, `description`, `close`, `content` and
 * `actions`.
 */
export class CuttleDialog extends Modal {
  protected override readonly component = "dialog";
  protected override readonly componentStyles = {
    base: modalBase,
    forcedColors: modalForcedColors,
  };
}
