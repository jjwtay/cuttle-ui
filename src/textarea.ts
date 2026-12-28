/** Registers `<cuttle-textarea>`. */
import { CuttleTextarea } from "./internal/textarea/textarea.js";
import { register } from "./internal/register.js";

export { CuttleTextarea };
export type { TextareaResize } from "./internal/textarea/textarea.js";

register("cuttle-textarea", CuttleTextarea);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-textarea": CuttleTextarea;
  }
}
