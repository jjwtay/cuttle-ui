/** The charts of Bootstrap, which has none of its own. */
import { chartCss, donutCss, meterCss, sparklineCss } from "../charts.js";

/** For the sparkline. */
export const sparkline: string = sparklineCss({ line: 2, area: 16 });

/** For the meter. Its bar has the corners of the progress. */
export const meter: string = meterCss("var(--cuttle-radius-control)");

/** For the chart. The values are in a dark box, as in its tooltip. */
export const chart: string = chartCss({ bars: 2, isTipDark: true });

/** For the donut. It has none of its own. */
export const donut: string = donutCss(3);
