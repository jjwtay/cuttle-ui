/** The charts of iOS, compared with framework7 9.4.0 and the guidelines of Apple. */
import { meterCss, sparklineCss } from "../charts.js";

/** For the sparkline. */
export const sparkline: string = sparklineCss({ line: 2, area: 16 });

/** For the meter. Its bar has the corners of the progress. */
export const meter: string = meterCss("99px");
