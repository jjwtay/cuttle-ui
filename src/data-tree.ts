/** Registers `<cuttle-data-tree-item>`, `<cuttle-data-tree-pager>` and `<cuttle-data-tree>`. */
import { CuttleDataTreeItem } from "./internal/data-tree/data-tree-item.js";
import { CuttleDataTreePager } from "./internal/data-tree/data-tree-pager.js";
import { CuttleDataTree } from "./internal/data-tree/data-tree.js";
import { register } from "./internal/register.js";

export type { CheckLists, DataTreeChange } from "./internal/data-tree/checks.js";
export type { RenderRow } from "./internal/data-tree/contents.js";
export type {
  DataTreeData,
  DataTreeParentDetail,
  DataTreeRow,
  DataTreeRowDetail,
} from "./internal/data-tree/data.js";
export type {
  DataTreeChangeDetail,
  DataTreeClickDetail,
  DataTreeLoadDetail,
  DataTreePageDetail,
  DataTreeToggleDetail,
} from "./internal/data-tree/data-tree.js";
export type { DataTreeSelectDetail, MenuItems } from "./internal/data-tree/menus.js";
export type { CanMove, DataTreeMoveDetail } from "./internal/data-tree/moves.js";
export type { DataTreeElements } from "./internal/data-tree/elements.js";
export type { DataTreeRowInfo } from "./internal/data-tree/row-info.js";
export type { DataTreeLabels } from "./internal/data-tree/labels.js";
export type { TreeSize } from "./internal/tree/tree-item.js";
export type { Widgets } from "./internal/widget-tags.js";
export { CuttleDataTree, CuttleDataTreeItem, CuttleDataTreePager };

register("cuttle-data-tree-item", CuttleDataTreeItem);
register("cuttle-data-tree-pager", CuttleDataTreePager);
register("cuttle-data-tree", CuttleDataTree);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-data-tree-item": CuttleDataTreeItem;
    "cuttle-data-tree-pager": CuttleDataTreePager;
    "cuttle-data-tree": CuttleDataTree;
  }
}
