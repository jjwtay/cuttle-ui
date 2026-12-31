/** Registers `<cuttle-ribbon>`, `<cuttle-ribbon-tab>`, `<cuttle-ribbon-group>` and `<cuttle-ribbon-item>`. */
import "./button.js";
import { register } from "./internal/register.js";
import { CuttleRibbonGroup } from "./internal/ribbon/ribbon-group.js";
import { CuttleRibbonItem } from "./internal/ribbon/ribbon-item.js";
import { CuttleRibbonTab } from "./internal/ribbon/ribbon-tab.js";
import { CuttleRibbon } from "./internal/ribbon/ribbon.js";
import "./popover.js";
import "./tabs.js";
import "./tooltip.js";

export { CuttleRibbon, CuttleRibbonGroup, CuttleRibbonItem, CuttleRibbonTab };
export type { RibbonLayout } from "./internal/ribbon/layout.js";
export type {
  RibbonLabels,
  RibbonLayoutDetail,
  RibbonTabDetail,
} from "./internal/ribbon/ribbon.js";

register("cuttle-ribbon-item", CuttleRibbonItem);
register("cuttle-ribbon-group", CuttleRibbonGroup);
register("cuttle-ribbon-tab", CuttleRibbonTab);
register("cuttle-ribbon", CuttleRibbon);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-ribbon": CuttleRibbon;
    "cuttle-ribbon-tab": CuttleRibbonTab;
    "cuttle-ribbon-group": CuttleRibbonGroup;
    "cuttle-ribbon-item": CuttleRibbonItem;
  }
}
