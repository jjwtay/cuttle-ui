/** Registers `<cuttle-pagination>`. */
import { CuttlePagination } from "./internal/pagination/pagination.js";
import { register } from "./internal/register.js";

export { CuttlePagination };

register("cuttle-pagination", CuttlePagination);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-pagination": CuttlePagination;
  }
}
