/** Registers `<cuttle-card>`. */
import { CuttleCard } from "./internal/card/card.js";
import { register } from "./internal/register.js";

export { CuttleCard };

register("cuttle-card", CuttleCard);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-card": CuttleCard;
  }
}
