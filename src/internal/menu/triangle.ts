/** Decides whether the mouse is on its way to a submenu, across other items. */

/** A point in the window. */
export interface Point {
  readonly x: number;
  readonly y: number;
}
type Edges = Pick<DOMRect, "left" | "right" | "top" | "bottom">;

const side = (p: Point, a: Point, b: Point): number =>
  (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);

/** Whether `point` is between `from` and the near edge of the submenu. */
export const isHeadingTo = (submenu: Edges, from: Point, point: Point): boolean => {
  const x = from.x < submenu.left ? submenu.left : submenu.right;
  // Some room above and below, since nobody moves in a straight line.
  const top = { x, y: submenu.top - 16 };
  const bottom = { x, y: submenu.bottom + 16 };
  const sides = [side(point, from, top), side(point, top, bottom), side(point, bottom, from)];
  return sides.every((one) => one >= 0) || sides.every((one) => one <= 0);
};
