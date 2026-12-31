/** The charts of iOS, compared with framework7 9.4.0 and the guidelines of Apple. */
import { chartCss, donutCss, meterCss, sparklineCss } from "../charts.js";

/** For the sparkline. */
export const sparkline: string = sparklineCss({ line: 2, area: 16 });

/** For the meter. Its bar has the corners of the progress. */
export const meter: string = meterCss("99px");

/** For the chart. The values are at the end, as in the apps of Apple. */
export const chart: string = chartCss({ bars: 4, tip: "12px", isAtEnd: true });

/** For the donut. Its slices are a little round, as its bars. */
export const donut: string = donutCss(3);
