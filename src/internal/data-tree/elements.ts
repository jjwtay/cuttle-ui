/** What a data tree is made of: our elements, or those of the app that extend them. */
import { WidgetTags } from "../widget-tags.js";
import { CuttleDataTreeItem } from "./data-tree-item.js";
import { CuttleDataTreePager } from "./data-tree-pager.js";

/** The tags of web components that the tree makes instead of ours. Each has to extend ours. */
export interface DataTreeElements {
  /** Extends `CuttleDataTreeItem`. */
  readonly row?: string;
  /** Extends `CuttleDataTreePager`. */
  readonly pager?: string;
}
/** Those that it makes now. */
export type ElementTags = Required<DataTreeElements>;

export const OUR_TAGS: ElementTags = {
  row: "cuttle-data-tree-item",
  pager: "cuttle-data-tree-pager",
};
const OUR_CLASSES = { row: CuttleDataTreeItem, pager: CuttleDataTreePager };

/** Knows which elements can be made already. Until then, and when they do not fit, ours are. */
export class TreeElements extends WidgetTags {
  readonly #refused = new Set<string>();

  tagsFor({ pager, row }: DataTreeElements): ElementTags {
    return { row: this.#tagFor("row", row), pager: this.#tagFor("pager", pager) };
  }
  #tagFor(name: keyof ElementTags, wanted = ""): string {
    const tag = this.ready(wanted);
    if (!tag) return OUR_TAGS[name];
    if (customElements.get(tag)?.prototype instanceof OUR_CLASSES[name]) return tag;
    if (!this.#refused.has(tag))
      this.warn(`"${tag}" has to extend ${OUR_CLASSES[name].name} to be used for each ${name}.`);
    this.#refused.add(tag);
    return OUR_TAGS[name];
  }
}
