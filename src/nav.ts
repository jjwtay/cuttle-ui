/** Registers `<cuttle-nav-item>`, `<cuttle-nav-group>` and `<cuttle-nav>`. */
import { CuttleNav, CuttleNavGroup, CuttleNavItem } from "./internal/nav/nav.js";
import { register } from "./internal/register.js";

export { CuttleNav, CuttleNavGroup, CuttleNavItem };

register("cuttle-nav-item", CuttleNavItem);
register("cuttle-nav-group", CuttleNavGroup);
register("cuttle-nav", CuttleNav);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-nav-item": CuttleNavItem;
    "cuttle-nav-group": CuttleNavGroup;
    "cuttle-nav": CuttleNav;
  }
}
