/** Registers `<cuttle-menu>` and what goes in it. */
import { CuttleMenu } from "./internal/menu/menu.js";
import { CuttleMenuItem } from "./internal/menu/menu-item.js";
import { CuttleMenuGroup } from "./internal/menu/menu-parts.js";
import { CuttleMenuDivider } from "./internal/menu/menu-parts.js";
import { register } from "./internal/register.js";

export { CuttleMenu, CuttleMenuItem, CuttleMenuGroup, CuttleMenuDivider };
export type { SubmenuOn, Submenus } from "./internal/menu/menu.js";
export type { MenuItemType } from "./internal/menu/menu-item.js";

register("cuttle-menu-divider", CuttleMenuDivider);
register("cuttle-menu-group", CuttleMenuGroup);
register("cuttle-menu-item", CuttleMenuItem);
register("cuttle-menu", CuttleMenu);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-menu": CuttleMenu;
    "cuttle-menu-item": CuttleMenuItem;
    "cuttle-menu-group": CuttleMenuGroup;
    "cuttle-menu-divider": CuttleMenuDivider;
  }
}
