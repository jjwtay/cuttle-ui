/** Registers `<cuttle-slider>`. */
import { register } from "./internal/register.js";
import { CuttleSlider } from "./internal/slider/slider.js";

export { CuttleSlider };

register("cuttle-slider", CuttleSlider);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-slider": CuttleSlider;
  }
}
