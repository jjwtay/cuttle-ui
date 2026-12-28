/** Registers `<cuttle-accordion-item>` and `<cuttle-accordion>`. */
import { CuttleAccordionItem } from "./internal/accordion/accordion-item.js";
import { CuttleAccordion } from "./internal/accordion/accordion.js";
import { register } from "./internal/register.js";

export { CuttleAccordion, CuttleAccordionItem };

register("cuttle-accordion-item", CuttleAccordionItem);
register("cuttle-accordion", CuttleAccordion);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-accordion-item": CuttleAccordionItem;
    "cuttle-accordion": CuttleAccordion;
  }
}
