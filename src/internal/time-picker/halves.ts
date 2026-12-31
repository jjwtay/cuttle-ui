/** The two halves of the day as joined buttons, for the designs without a list of them. */
import type { CuttleToggleGroup } from "../toggle-group/toggle-group.js";
import { html, live, nothing } from "../lit.js";
import type { TimeColumn } from "./time-columns.js";

/** The buttons, or nothing where the day has 24 hours. */
export const halvesOfDay = (
  columns: readonly TimeColumn[],
  choose: (time: string) => void,
): unknown => {
  const column = columns.find(({ unit }) => unit === "half");
  if (!column) return nothing;
  const { name, cells, reachable } = column;
  const chosen = (event: Event): void => {
    event.stopPropagation();
    const { value } = event.currentTarget as CuttleToggleGroup;
    choose(cells[Number(value)]?.time ?? "");
  };
  return html`<cuttle-toggle-group
    part="halves"
    exportparts="items: halves-items"
    size="small"
    required
    aria-label=${name}
    .value=${live(String(reachable))}
    @input=${(event: Event) => event.stopPropagation()}
    @change=${chosen}
    >${cells.map(
      ({ label, value, time }) =>
        html`<cuttle-toggle
          part="half"
          exportparts="base: half-base"
          value=${value}
          ?disabled=${time === ""}
          >${label}</cuttle-toggle
        >`,
    )}</cuttle-toggle-group
  >`;
};
