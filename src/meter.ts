/** Registers `<cuttle-meter>`. */
import { CuttleMeter } from "./internal/meter/meter.js";
import { register } from "./internal/register.js";

export { CuttleMeter };
export type { ChartFormat } from "./internal/chart/numbers.js";
export type { ChartSegment } from "./internal/chart/segments.js";
export type { MeterLabels, MeterLimit, MeterShape } from "./internal/meter/meter.js";

register("cuttle-meter", CuttleMeter);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-meter": CuttleMeter;
  }
}
