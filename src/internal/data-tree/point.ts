/** Where something is that lies over the rows of a data tree. */

/** A point of the window. */
export interface Point {
  readonly x: number;
  readonly y: number;
}
/** The same point from the corner of the tree, which can scroll by itself. */
export const pointIn = (tree: HTMLElement, { x, y }: Point): Point => {
  const { left, top } = tree.getBoundingClientRect();
  return {
    x: x - left - tree.clientLeft + tree.scrollLeft,
    y: y - top - tree.clientTop + tree.scrollTop,
  };
};
