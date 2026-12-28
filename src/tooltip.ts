/** Registers `<cuttle-tooltip>`. */
import { CuttleTooltip } from "./internal/tooltip/tooltip.js";
import { register } from "./internal/register.js";

export { CuttleTooltip };

register("cuttle-tooltip", CuttleTooltip);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-tooltip": CuttleTooltip;
  }
}
