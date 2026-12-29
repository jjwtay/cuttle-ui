/** Registers `<cuttle-chip>`. */
import { CuttleChip } from "./internal/chip/chip.js";
import { register } from "./internal/register.js";

export { CuttleChip };
export type { ChipVariant } from "./internal/chip/chip.js";

register("cuttle-chip", CuttleChip);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-chip": CuttleChip;
  }
}
