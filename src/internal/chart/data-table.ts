/** The rows of a chart as a table, for who wants the numbers, or cannot see the chart. */
import { html, nothing } from "../lit.js";
import type { ChartContent } from "./drawing.js";
import { numberIn } from "./series.js";

/** More than anybody reads, and few enough for a browser. */
const MOST = 1000;

/** The table. `heading` is that of the first column, and `more` says that some rows are missing. */
export const dataTable = (
  { rows, allSeries, textOf, write }: ChartContent,
  {
    label,
    heading,
    more,
  }: {
    readonly label: string;
    readonly heading: string;
    readonly more: (count: number, total: number) => string;
  },
): unknown =>
  html`<cuttle-table part="table" exportparts="base: table-base" size="small" label=${label}
    ><table>
      ${
        rows.length > MOST
          ? html`<caption>
              ${more(MOST, rows.length)}
            </caption>`
          : nothing
      }
      <thead>
        <tr>
          <th scope="col">${heading}</th>
          ${allSeries.map((one) => html`<th scope="col" data-numeric>${one.label}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${rows.slice(0, MOST).map(
          (row, at) =>
            html`<tr>
              <th scope="row">${textOf(at)}</th>
              ${allSeries.map(({ key }) => {
                const value = numberIn(row, key);
                return html`<td data-numeric>${Number.isNaN(value) ? nothing : write(value)}</td>`;
              })}
            </tr>`,
        )}
      </tbody>
    </table></cuttle-table
  >`;
