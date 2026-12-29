/** Registers `<cuttle-tree-item>` and `<cuttle-tree>`. */
import "./progress.js";
import { register } from "./internal/register.js";
import { CuttleTreeItem } from "./internal/tree/tree-item.js";
import { CuttleTree } from "./internal/tree/tree.js";

export type { TreeChoice, TreeSize } from "./internal/tree/tree-item.js";
export type { TreeLoadDetail, TreeToggleDetail } from "./internal/tree/tree.js";
export { CuttleTree, CuttleTreeItem };

register("cuttle-tree-item", CuttleTreeItem);
register("cuttle-tree", CuttleTree);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-tree-item": CuttleTreeItem;
    "cuttle-tree": CuttleTree;
  }
}
