/** Registers `<cuttle-file-field>`. */
import { CuttleFileField } from "./internal/file-field/file-field.js";
import { register } from "./internal/register.js";

export { CuttleFileField };

register("cuttle-file-field", CuttleFileField);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-file-field": CuttleFileField;
  }
}
