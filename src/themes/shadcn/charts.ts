/** The charts of shadcn/ui, compared with those that it makes with `recharts` 3.11.3. */
import { chartCss, donutCss, meterCss, sparklineCss } from "../charts.js";

/** For the sparkline. */
export const sparkline: string = sparklineCss({ line: 2, area: 16 });

/** For the meter. Its bar has the corners of the progress. */
export const meter: string = meterCss("99px");

/** For the chart. It has round bars, and no line at the axis. */
export const chart: string = chartCss({ bars: 6, axis: "transparent" });

/** For the donut. Recharts has no round corners. */
export const donut: string = donutCss(0);
