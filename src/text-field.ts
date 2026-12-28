/** Registers `<cuttle-text-field>`. */
import { CuttleTextField } from "./internal/text-field/text-field.js";
import { register } from "./internal/register.js";

export { CuttleTextField };
export type { ControlSize, TextFieldType } from "./internal/text-field/text-field.js";

register("cuttle-text-field", CuttleTextField);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-text-field": CuttleTextField;
  }
}
