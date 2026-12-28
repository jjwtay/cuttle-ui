/** Calculates where a popup goes. Has no DOM, so that it can be tested by itself. */

/** The side of the anchor that a popup is on. */
export type Side = "top" | "bottom" | "left" | "right";
/** How it lines up with the anchor along that side. */
export type Align = "start" | "center" | "end";

/** A rectangle in the window. */
export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/** What to place, and where. */
export interface Placement {
  readonly anchor: Box;
  readonly popup: { readonly width: number; readonly height: number };
  readonly view: { readonly width: number; readonly height: number };
  readonly side: Side;
  readonly align: Align;
  /** The distance to the anchor. */
  readonly gap: number;
}
/** Where it goes. */
export interface Placed {
  readonly left: number;
  readonly top: number;
  /** Another side than asked for when there is more room. */
  readonly side: Side;
  /** The room there is, for a popup that scrolls. */
  readonly maxHeight: number;
}

/** The distance that a popup keeps from the edges of the window. */
const EDGE = 8;
const OPPOSITE: Readonly<Record<Side, Side>> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

const clamp = (value: number, size: number, room: number): number =>
  Math.max(EDGE, Math.min(value, room - size - EDGE));
const line = (start: number, length: number, size: number, align: Align): number =>
  align === "start" ? start : align === "end" ? start + length - size : start + (length - size) / 2;

/** Puts a popup beside its anchor, on the other side if it does not fit, and inside the window. */
export const place = ({ anchor, popup, view, side: wanted, align, gap }: Placement): Placed => {
  const room: Readonly<Record<Side, number>> = {
    top: anchor.top - gap - EDGE,
    bottom: view.height - anchor.top - anchor.height - gap - EDGE,
    left: anchor.left - gap - EDGE,
    right: view.width - anchor.left - anchor.width - gap - EDGE,
  };
  const vertical = wanted === "top" || wanted === "bottom";
  const other = OPPOSITE[wanted];
  const needed = vertical ? popup.height : popup.width;
  const side = needed > room[wanted] && room[other] > room[wanted] ? other : wanted;
  if (vertical) {
    const maxHeight = Math.max(0, room[side]);
    const height = Math.min(popup.height, maxHeight);
    return {
      side,
      maxHeight,
      left: clamp(line(anchor.left, anchor.width, popup.width, align), popup.width, view.width),
      top: side === "bottom" ? anchor.top + anchor.height + gap : anchor.top - gap - height,
    };
  }
  const maxHeight = view.height - 2 * EDGE;
  const left =
    side === "right" ? anchor.left + anchor.width + gap : anchor.left - gap - popup.width;
  return {
    side,
    maxHeight,
    left: clamp(left, popup.width, view.width),
    top: clamp(
      line(anchor.top, anchor.height, popup.height, align),
      Math.min(popup.height, maxHeight),
      view.height,
    ),
  };
};
