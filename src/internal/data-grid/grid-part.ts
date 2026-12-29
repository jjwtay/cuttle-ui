/** The base of the parts of a data grid that load later. They are not components of their own. */
import { LitElement } from "../lit.js";
import { sheetOf } from "../theme-registry.js";

/** Has its own CSS. The colors and the texts come from the grid around it. */
export abstract class GridPart extends LitElement {
  protected abstract readonly css: string;

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheetOf(this.css)];
    return root;
  }
}
