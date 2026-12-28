/** Registers `<cuttle-breadcrumb-item>` and `<cuttle-breadcrumb>`. */
import { CuttleBreadcrumb, CuttleBreadcrumbItem } from "./internal/breadcrumb/breadcrumb.js";
import { register } from "./internal/register.js";

export { CuttleBreadcrumb, CuttleBreadcrumbItem };

register("cuttle-breadcrumb-item", CuttleBreadcrumbItem);
register("cuttle-breadcrumb", CuttleBreadcrumb);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-breadcrumb-item": CuttleBreadcrumbItem;
    "cuttle-breadcrumb": CuttleBreadcrumb;
  }
}
