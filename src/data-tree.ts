/** Registers `<cuttle-data-tree-item>` and `<cuttle-data-tree>`. */
import { CuttleDataTreeItem } from "./internal/data-tree/data-tree-item.js";
import { CuttleDataTree } from "./internal/data-tree/data-tree.js";
import { register } from "./internal/register.js";

export type { RenderRow } from "./internal/data-tree/contents.js";
export type { DataTreeData, DataTreeRow } from "./internal/data-tree/data.js";
export type { DataTreeClickDetail, DataTreeToggleDetail } from "./internal/data-tree/data-tree.js";
export type { TreeSize } from "./internal/tree/tree-item.js";
export type { Widgets } from "./internal/widget-tags.js";
export { CuttleDataTree, CuttleDataTreeItem };

register("cuttle-data-tree-item", CuttleDataTreeItem);
register("cuttle-data-tree", CuttleDataTree);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-data-tree-item": CuttleDataTreeItem;
    "cuttle-data-tree": CuttleDataTree;
  }
}
