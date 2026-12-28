/** Registers `<cuttle-progress>`. */
import { CuttleProgress } from "./internal/progress/progress.js";
import { register } from "./internal/register.js";

export { CuttleProgress };
export type { ProgressShape } from "./internal/progress/progress.js";

register("cuttle-progress", CuttleProgress);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-progress": CuttleProgress;
  }
}
