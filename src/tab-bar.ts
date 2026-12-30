/** Registers `<cuttle-tab-bar-item>` and `<cuttle-tab-bar>`. */
import { CuttleTabBarItem } from "./internal/tab-bar/tab-bar-item.js";
import { CuttleTabBar } from "./internal/tab-bar/tab-bar.js";
import { register } from "./internal/register.js";

export { CuttleTabBar, CuttleTabBarItem };

register("cuttle-tab-bar-item", CuttleTabBarItem);
register("cuttle-tab-bar", CuttleTabBar);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-tab-bar-item": CuttleTabBarItem;
    "cuttle-tab-bar": CuttleTabBar;
  }
}
