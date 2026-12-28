/** Registers `<cuttle-avatar>`. */
import { CuttleAvatar } from "./internal/avatar/avatar.js";
import { register } from "./internal/register.js";

export { CuttleAvatar };
export type { AvatarShape } from "./internal/avatar/avatar.js";

register("cuttle-avatar", CuttleAvatar);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-avatar": CuttleAvatar;
  }
}
