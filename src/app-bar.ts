/** Registers `<cuttle-app-bar>`. */
import { CuttleAppBar } from "./internal/app-bar/app-bar.js";
import { register } from "./internal/register.js";

export { CuttleAppBar };
export type { BarSize } from "./internal/bar.js";

register("cuttle-app-bar", CuttleAppBar);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-app-bar": CuttleAppBar;
  }
}
