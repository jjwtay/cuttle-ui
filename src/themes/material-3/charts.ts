/** The charts of Material 3, which has none of its own. */
import { chartCss, donutCss, meterCss, sparklineCss } from "../charts.js";

/** For the sparkline. */
export const sparkline: string = sparklineCss({ line: 2, area: 16 });

/** For the meter. Its bar has the corners of the progress. */
export const meter: string = meterCss("99px");

/** For the chart. Its bars are as round as its small shapes, and the values are in a card. */
export const chart: string = chartCss({ bars: 8, tip: "12px" });

/** For the donut. Its slices are a little round, as its bars. */
export const donut: string = donutCss(3);
