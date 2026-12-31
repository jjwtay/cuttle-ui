/** Registers `<cuttle-color-panel>`, and the field and the button in it. */
import "./button.js";
import { CuttleColorPanel } from "./internal/color/color-panel.js";
import { register } from "./internal/register.js";
import "./text-field.js";

export { CuttleColorPanel };
export type { ColorView } from "./internal/color/color-view.js";
export type { ColorLabels, ColorNames } from "./internal/color/labels.js";
export type { ColorSwatch, ColorSwatches } from "./internal/color/swatches.js";

register("cuttle-color-panel", CuttleColorPanel);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-color-panel": CuttleColorPanel;
  }
}
