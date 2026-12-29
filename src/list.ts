/** Registers `<cuttle-list-item>` and `<cuttle-list>`. */
import { CuttleList, CuttleListItem } from "./internal/list/list.js";
import { register } from "./internal/register.js";

export { CuttleList, CuttleListItem };

register("cuttle-list-item", CuttleListItem);
register("cuttle-list", CuttleList);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-list-item": CuttleListItem;
    "cuttle-list": CuttleList;
  }
}
