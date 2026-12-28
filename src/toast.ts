/** Registers `<cuttle-toast>` and `<cuttle-toaster>`, and has the function that shows a toast. */
import "./button.js";
import { CuttleToaster } from "./internal/toast/toaster.js";
import { CuttleToast } from "./internal/toast/toast.js";
import { register } from "./internal/register.js";

export { CuttleToaster, CuttleToast };
export { toast } from "./internal/toast/show-toast.js";
export type { ToastOptions } from "./internal/toast/show-toast.js";
export type { ToastPlacement } from "./internal/toast/toaster.js";

register("cuttle-toast", CuttleToast);
register("cuttle-toaster", CuttleToaster);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-toaster": CuttleToaster;
    "cuttle-toast": CuttleToast;
  }
}
