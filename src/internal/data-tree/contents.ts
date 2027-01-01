/** What the app draws in a data tree: the rows, and the forms under them. */
import { WidgetTags } from "../widget-tags.js";
import type { Widgets } from "../widget-tags.js";
import type { CuttleDataTreeItem } from "./data-tree-item.js";
import type { DataTreeRow } from "./data.js";
import { isSameInfo } from "./row-info.js";
import type { DataTreeRowInfo } from "./row-info.js";

/**
 * Draws a row with an element or a text. Without an answer, its component or its name is used. It is
 * a method for TypeScript, so that an app can ask for its own type of rows.
 */
export type RenderRow<Row extends DataTreeRow = DataTreeRow> = {
  draw(row: Row, info: DataTreeRowInfo): Element | string | undefined;
}["draw"];

/** What the app says about how rows look. */
export interface ContentSettings {
  readonly rowWidgets: Widgets;
  readonly editWidgets: Widgets;
  readonly renderRow: RenderRow | undefined;
}
/** What each component of the app gets. */
interface Given {
  readonly row: DataTreeRow;
  readonly info: DataTreeRowInfo;
}
/** What is in a row now, and what it was made with. */
interface Drawn {
  readonly row: DataTreeRow;
  readonly info: DataTreeRowInfo;
  readonly tag: string | undefined;
  readonly renderRow: RenderRow | undefined;
  readonly content: ChildNode;
}

const tagIn = (widgets: Widgets, { kind }: DataTreeRow): string | undefined =>
  kind !== undefined && Object.hasOwn(widgets, kind) ? widgets[kind] : undefined;
/** Whether the app has a form for this kind of row. */
export const hasFormFor = (widgets: Widgets, row: DataTreeRow): boolean =>
  Boolean(tagIn(widgets, row));

/** Draws the rows, and only what is new in them. */
export class RowContents extends WidgetTags {
  readonly #drawn = new WeakMap<CuttleDataTreeItem, Drawn>();
  readonly #forms = new WeakMap<CuttleDataTreeItem, HTMLElement>();
  /** What each component of the app got last. */
  readonly #given = new WeakMap<Element, Given>();

  draw(item: CuttleDataTreeItem, { info: now, row }: Given, settings: ContentSettings): void {
    const before = this.#drawn.get(item)?.info;
    const given = { row, info: before && isSameInfo(before, now) ? before : now };
    // For an element of the app that extends ours.
    Object.assign(item, given);
    this.#drawRow(item, given, settings);
    this.#drawForm(item, given, settings);
  }

  #drawRow(
    item: CuttleDataTreeItem,
    { info, row }: Given,
    { renderRow, rowWidgets }: ContentSettings,
  ): void {
    const before = this.#drawn.get(item);
    const tag = this.ready(tagIn(rowWidgets, row) ?? "");
    const isOld = before?.row === row && before.info === info;
    if (isOld && before.tag === tag && before.renderRow === renderRow) return;
    const given = renderRow?.(row, info);
    let content: ChildNode;
    if (given !== undefined) content = given instanceof Element ? given : new Text(given);
    else if (tag) content = this.#widget(tag, before?.content, { row, info });
    else content = new Text(row.name);
    if (content !== before?.content) {
      before?.content.remove();
      item.prepend(content);
    }
    this.#drawn.set(item, { row, info, tag, renderRow, content });
  }
  /** It stays the same element while it is open, so that the reader can go on in it. */
  #drawForm(
    item: CuttleDataTreeItem,
    { info, row }: Given,
    { editWidgets }: ContentSettings,
  ): void {
    const before = this.#forms.get(item);
    const tag = item.open ? this.ready(tagIn(editWidgets, row) ?? "") : undefined;
    item.hasForm = tag !== undefined;
    const form = tag ? this.#widget(tag, before, { row, info }) : undefined;
    if (form === before) return;
    before?.remove();
    if (form) {
      form.slot = "form";
      this.#forms.set(item, form);
      this.#drawn.get(item)?.content.after(form);
    } else this.#forms.delete(item);
  }
  /** The component that is there, or a new one, with the data. */
  #widget(tag: string, before: ChildNode | undefined, given: Given): HTMLElement {
    const isThere = before instanceof HTMLElement && before.localName === tag;
    const widget = isThere ? before : document.createElement(tag);
    const last = this.#given.get(widget);
    if (last?.row !== given.row) Object.assign(widget, { row: given.row });
    if (last?.info !== given.info) Object.assign(widget, { info: given.info });
    this.#given.set(widget, given);
    return widget;
  }
  /** The form that is open under a row. */
  formOf(item: CuttleDataTreeItem): HTMLElement | undefined {
    return this.#forms.get(item);
  }
}
