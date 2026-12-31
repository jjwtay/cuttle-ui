/** Registers `<cuttle-player>`, with the buttons and the menus in it. */
import "./button.js";
import { CuttlePlayer } from "./internal/player/player.js";
import { register } from "./internal/register.js";
import "./menu.js";
import "./progress.js";

export type { BarSize } from "./internal/bar.js";
export type { PlayerLabels } from "./internal/player/labels.js";
export type { PlayerPeriodDetail, PlayerTimeDetail } from "./internal/player/player.js";
export type { PlayerMark } from "./internal/player/timeline.js";
export { CuttlePlayer };

register("cuttle-player", CuttlePlayer);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-player": CuttlePlayer;
  }
}
