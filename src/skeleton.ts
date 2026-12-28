/** Registers `<cuttle-skeleton>`. */
import { register } from "./internal/register.js";
import { CuttleSkeleton } from "./internal/skeleton/skeleton.js";

export { CuttleSkeleton };
export type { SkeletonShape } from "./internal/skeleton/skeleton.js";

register("cuttle-skeleton", CuttleSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-skeleton": CuttleSkeleton;
  }
}
