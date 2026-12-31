/** Registers `<cuttle-refresh>`. */
import { CuttleRefresh } from "./internal/refresh/refresh.js";
import { register } from "./internal/register.js";

export { CuttleRefresh };

register("cuttle-refresh", CuttleRefresh);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-refresh": CuttleRefresh;
  }
}
