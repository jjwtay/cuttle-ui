/** Registers `<cuttle-sparkline>`. */
import { register } from "./internal/register.js";
import { CuttleSparkline } from "./internal/sparkline/sparkline.js";

export { CuttleSparkline };
export type { ChartFormat, ChartValues } from "./internal/chart/numbers.js";
export type { SparklineShape } from "./internal/sparkline/drawing.js";
export type { SparklineLabels } from "./internal/sparkline/sparkline.js";

register("cuttle-sparkline", CuttleSparkline);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-sparkline": CuttleSparkline;
  }
}
