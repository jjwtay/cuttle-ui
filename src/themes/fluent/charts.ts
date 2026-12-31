/** The charts of Fluent, compared with `@fluentui/react-charts` 9.3.30. */
import { chartCss, donutCss, meterCss, sparklineCss } from "../charts.js";

/** For the sparkline. */
export const sparkline: string = sparklineCss({ line: 2, area: 16 });

/** For the meter. Its bar has the corners of the progress. */
export const meter: string = meterCss("var(--cuttle-radius-control)");

/** For the chart. Its bars have corners of 3px. */
export const chart: string = chartCss({ bars: 3 });

/** For the donut. Its donut has no round corners. */
export const donut: string = donutCss(0);
