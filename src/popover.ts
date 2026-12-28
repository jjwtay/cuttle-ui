/** Registers `<cuttle-popover>`. */
import { CuttlePopover } from "./internal/popover/popover.js";
import { register } from "./internal/register.js";

export { CuttlePopover };

register("cuttle-popover", CuttlePopover);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-popover": CuttlePopover;
  }
}
