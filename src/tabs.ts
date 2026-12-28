/** Registers `<cuttle-tabs>`, `<cuttle-tab>` and `<cuttle-tab-panel>`. */
import { CuttleTabs } from "./internal/tabs/tabs.js";
import { CuttleTab } from "./internal/tabs/tab.js";
import { CuttleTabPanel } from "./internal/tabs/tab.js";
import { register } from "./internal/register.js";

export { CuttleTabs, CuttleTab, CuttleTabPanel };

register("cuttle-tab-panel", CuttleTabPanel);
register("cuttle-tab", CuttleTab);
register("cuttle-tabs", CuttleTabs);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-tabs": CuttleTabs;
    "cuttle-tab": CuttleTab;
    "cuttle-tab-panel": CuttleTabPanel;
  }
}
