/**
 * Puts the CSS of a table in the page. A table and its cells are written by the page, where the CSS
 * inside a component does not reach.
 */

const sheets = new WeakMap<Document | ShadowRoot, CSSStyleSheet>();

/** Gives the page, or the shadow root that the table is in, this CSS instead of the last one. */
export const stylePage = (root: Node, css: string): void => {
  if (!(root instanceof Document || root instanceof ShadowRoot)) return;
  let sheet = sheets.get(root);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheets.set(root, sheet);
  }
  if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets.push(sheet);
  sheet.replaceSync(css);
};
