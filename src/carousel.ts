/** Registers `<cuttle-carousel-item>` and `<cuttle-carousel>`. */
import { CuttleCarousel } from "./internal/carousel/carousel.js";
import { CuttleCarouselItem } from "./internal/carousel/carousel-item.js";
import { register } from "./internal/register.js";

export { CuttleCarousel, CuttleCarouselItem };

register("cuttle-carousel-item", CuttleCarouselItem);
register("cuttle-carousel", CuttleCarousel);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-carousel": CuttleCarousel;
    "cuttle-carousel-item": CuttleCarouselItem;
  }
}
