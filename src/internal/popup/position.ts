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
/** The edges of the window that a phone needs for itself. */
export interface SafeEdges {
  readonly top: number;
  readonly bottom: number;
  /** At both sides. */
  readonly inline: number;
}
/** What to place, and where. */
export interface Placement {
  readonly anchor: Box;
  readonly popup: { readonly width: number; readonly height: number };
  readonly view: { readonly width: number; readonly height: number };
  /** Default: nothing. */
  readonly safe?: SafeEdges;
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

const NOTHING: SafeEdges = { top: 0, bottom: 0, inline: 0 };

const clamp = (value: number, size: number, from: number, to: number): number =>
  Math.max(from, Math.min(value, to - size));
const line = (start: number, length: number, size: number, align: Align): number =>
  align === "start" ? start : align === "end" ? start + length - size : start + (length - size) / 2;

/** Puts a popup beside its anchor, on the other side if it does not fit, and inside the window. */
export const place = (placement: Placement): Placed => {
  const { anchor, popup, view, safe = NOTHING, side: wanted, align, gap } = placement;
  const from = { x: EDGE + safe.inline, y: EDGE + safe.top };
  const to = { x: view.width - EDGE - safe.inline, y: view.height - EDGE - safe.bottom };
  const room: Readonly<Record<Side, number>> = {
    top: anchor.top - gap - from.y,
    bottom: to.y - anchor.top - anchor.height - gap,
    left: anchor.left - gap - from.x,
    right: to.x - anchor.left - anchor.width - gap,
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
      left: clamp(line(anchor.left, anchor.width, popup.width, align), popup.width, from.x, to.x),
      top: side === "bottom" ? anchor.top + anchor.height + gap : anchor.top - gap - height,
    };
  }
  const maxHeight = to.y - from.y;
  const left =
    side === "right" ? anchor.left + anchor.width + gap : anchor.left - gap - popup.width;
  return {
    side,
    maxHeight,
    left: clamp(left, popup.width, from.x, to.x),
    top: clamp(
      line(anchor.top, anchor.height, popup.height, align),
      Math.min(popup.height, maxHeight),
      from.y,
      to.y,
    ),
  };
};
