/** Registers `<cuttle-color-picker>`, and the panel in it. */
import "./color-panel.js";
import { CuttleColorPicker } from "./internal/color-picker/color-picker.js";
import { register } from "./internal/register.js";

export { CuttleColorPicker };
export type { ColorView } from "./internal/color/color-view.js";
export type { ColorLabels, ColorNames } from "./internal/color/labels.js";
export type { ColorSwatch, ColorSwatches } from "./internal/color/swatches.js";

register("cuttle-color-picker", CuttleColorPicker);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-color-picker": CuttleColorPicker;
  }
}
