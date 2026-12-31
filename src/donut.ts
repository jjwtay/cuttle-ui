/** Registers `<cuttle-donut>`. Needs `d3-shape`, which the app installs. */
import { CuttleDonut } from "./internal/donut/donut.js";
import { register } from "./internal/register.js";

export { CuttleDonut };
export type { ChartFormat } from "./internal/chart/numbers.js";
export type { ChartSegment } from "./internal/chart/segments.js";
export type { DonutClickDetail, DonutLabels, DonutShape } from "./internal/donut/donut.js";

register("cuttle-donut", CuttleDonut);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-donut": CuttleDonut;
  }
}
