/** Registers `<cuttle-toggle>` and `<cuttle-toggle-group>`. */
import { register } from "./internal/register.js";
import { CuttleToggleGroup } from "./internal/toggle-group/toggle-group.js";
import { CuttleToggle } from "./internal/toggle-group/toggle.js";

export { CuttleToggle, CuttleToggleGroup };
export type { ButtonSize } from "./internal/button/button.js";

register("cuttle-toggle", CuttleToggle);
register("cuttle-toggle-group", CuttleToggleGroup);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-toggle": CuttleToggle;
    "cuttle-toggle-group": CuttleToggleGroup;
  }
}
