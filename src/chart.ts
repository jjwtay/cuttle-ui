/** Registers `<cuttle-chart>`. Needs `d3-shape` and `d3-array`, which the app installs. */
import { CuttleChart } from "./internal/chart/chart.js";
import { register } from "./internal/register.js";

export { CuttleChart };
export type { ChartClickDetail } from "./internal/chart/chart.js";
export type { ChartTarget } from "./internal/chart/drawing.js";
export type { ChartFormat } from "./internal/chart/numbers.js";
export type { ChartSeries, ChartShape } from "./internal/chart/series.js";
export type { ChartLabels } from "./internal/chart/words.js";
export type { ChartXFormat, ChartXType } from "./internal/chart/x-axis.js";

register("cuttle-chart", CuttleChart);

declare global {
  interface HTMLElementTagNameMap {
    "cuttle-chart": CuttleChart;
  }
}
