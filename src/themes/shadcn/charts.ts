/** The charts of shadcn/ui, compared with those that it makes with `recharts` 3.11.3. */
import { meterCss, sparklineCss } from "../charts.js";

/** For the sparkline. */
export const sparkline: string = sparklineCss({ line: 2, area: 16 });

/** For the meter. Its bar has the corners of the progress. */
export const meter: string = meterCss("99px");
