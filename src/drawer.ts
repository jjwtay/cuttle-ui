/** Registers `<cuttle-drawer>`. */
import { CuttleDrawer } from "./internal/dialog/drawer.js";
import { register } from "./internal/register.js";

export { CuttleDrawer };
export type { DrawerSide } from "./internal/dialog/drawer.js";
export type { DialogCloseReason } from "./internal/dialog/modal.js";

register("cuttle-drawer", CuttleDrawer);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-drawer": CuttleDrawer;
  }
}
