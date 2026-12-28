/** Registers `<cuttle-radio-group>` and `<cuttle-radio>`. */
import { CuttleRadioGroup } from "./internal/radio-group/radio-group.js";
import { CuttleRadio } from "./internal/radio-group/radio.js";
import { register } from "./internal/register.js";

export { CuttleRadioGroup, CuttleRadio };
export type { Orientation } from "./internal/radio-group/radio-group.js";

register("cuttle-radio", CuttleRadio);
register("cuttle-radio-group", CuttleRadioGroup);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-radio-group": CuttleRadioGroup;
    "cuttle-radio": CuttleRadio;
  }
}
