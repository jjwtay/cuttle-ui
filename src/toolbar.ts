/** Registers `<cuttle-toolbar>`. */
import { register } from "./internal/register.js";
import { CuttleToolbar } from "./internal/toolbar/toolbar.js";

export { CuttleToolbar };
export type { BarSize, ToolbarSide } from "./internal/bar.js";

register("cuttle-toolbar", CuttleToolbar);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-toolbar": CuttleToolbar;
  }
}
