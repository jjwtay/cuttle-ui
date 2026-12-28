/** Registers `<cuttle-divider>`. */
import { CuttleDivider } from "./internal/divider/divider.js";
import { register } from "./internal/register.js";

export { CuttleDivider };

register("cuttle-divider", CuttleDivider);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-divider": CuttleDivider;
  }
}
