/** Registers `<cuttle-swipe-action>` and `<cuttle-swipe>`. */
import { register } from "./internal/register.js";
import { CuttleSwipe } from "./internal/swipe/swipe.js";
import { CuttleSwipeAction } from "./internal/swipe/swipe-action.js";

export { CuttleSwipe, CuttleSwipeAction };
export type { SwipeSide } from "./internal/swipe/swipe.js";
export type { SwipeSelectDetail } from "./internal/swipe/swipe-action.js";

register("cuttle-swipe-action", CuttleSwipeAction);
register("cuttle-swipe", CuttleSwipe);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-swipe": CuttleSwipe;
    "cuttle-swipe-action": CuttleSwipeAction;
  }
}
