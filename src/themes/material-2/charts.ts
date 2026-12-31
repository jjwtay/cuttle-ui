/** The charts of Material 2, compared with `@mui/x-charts` 9.20.0. */
import { chartCss, donutCss, meterCss, sparklineCss } from "../charts.js";

/** For the sparkline. */
export const sparkline: string = sparklineCss({ line: 2, area: 16 });

/** For the meter. Its bar has the corners of the progress. */
export const meter: string = meterCss("0");

/** For the chart. Its bars have no round corners, and its axis is a line. */
export const chart: string = chartCss({ bars: 0, axis: "var(--cuttle-color-on-surface-muted)" });

/** For the donut. MUI X Charts has no round corners. */
export const donut: string = donutCss(0);
