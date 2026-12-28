/** Registers `<cuttle-badge>`. */
import { CuttleBadge } from "./internal/badge/badge.js";
import { register } from "./internal/register.js";

export { CuttleBadge };
export type { BadgeVariant } from "./internal/badge/badge.js";

register("cuttle-badge", CuttleBadge);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-badge": CuttleBadge;
  }
}
