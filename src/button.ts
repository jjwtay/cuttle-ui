/** Registers `<cuttle-button>`. */
import { CuttleButton } from "./internal/button/button.js";
import { register } from "./internal/register.js";

export { CuttleButton } from "./internal/button/button.js";
export type { ButtonSize, ButtonType, ButtonVariant } from "./internal/button/button.js";
export type { Intent } from "./internal/variables.js";

register("cuttle-button", CuttleButton);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-button": CuttleButton;
  }
}
