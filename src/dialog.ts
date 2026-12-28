/** Registers `<cuttle-dialog>`. */
import { CuttleDialog } from "./internal/dialog/dialog.js";
import { register } from "./internal/register.js";

export { CuttleDialog };
export type { DialogCloseReason } from "./internal/dialog/dialog.js";

register("cuttle-dialog", CuttleDialog);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-dialog": CuttleDialog;
  }
}
