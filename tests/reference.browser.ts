import { expect, it } from "vitest";

import "../src/accordion.js";
import "../src/alert.js";
import "../src/app-bar.js";
import "../src/avatar.js";
import "../src/badge.js";
import "../src/breadcrumb.js";
import "../src/button.js";
import "../src/button-group.js";
import "../src/calendar.js";
import "../src/card.js";
import "../src/carousel.js";
import "../src/chart.js";
import "../src/checkbox.js";
import "../src/chip.js";
import "../src/color-panel.js";
import "../src/color-picker.js";
import "../src/data-grid.js";
import "../src/data-tree.js";
import "../src/date-picker.js";
import "../src/date-range-picker.js";
import "../src/dialog.js";
import "../src/divider.js";
import "../src/donut.js";
import "../src/drawer.js";
import "../src/file-field.js";
import "../src/list.js";
import "../src/menu.js";
import "../src/meter.js";
import "../src/nav.js";
import "../src/pagination.js";
import "../src/player.js";
import "../src/popover.js";
import "../src/progress.js";
import "../src/radio-group.js";
import "../src/refresh.js";
import "../src/sheet.js";
import "../src/swipe.js";
import "../src/combobox.js";
import "../src/select.js";
import "../src/skeleton.js";
import "../src/sparkline.js";
import "../src/slider.js";
import "../src/switch.js";
import "../src/tab-bar.js";
import "../src/table.js";
import "../src/tabs.js";
import "../src/text-field.js";
import "../src/textarea.js";
import "../src/time-picker.js";
import "../src/date-time-picker.js";
import "../src/toast.js";
import "../src/toggle-group.js";
import "../src/ribbon.js";
import "../src/toolbar.js";
import "../src/tooltip.js";
import "../src/tree.js";
import { COMPONENT_NAMES } from "../src/internal/theme-registry.js";

interface Entry {
  readonly attributes?: Readonly<Record<string, readonly [string, string]>>;
}

const sorted = (rows: readonly unknown[][]): unknown => Object.fromEntries(rows);

it("describes every attribute of every tag in the playground, and no others", async () => {
  const path: string = "/demo/playground/reference.js";
  const { REFERENCE } = (await import(/* @vite-ignore */ path)) as {
    REFERENCE: Readonly<Record<string, Entry>>;
  };
  const real = COMPONENT_NAMES.map((name) => {
    const { observedAttributes } = customElements.get(`cuttle-${name}`) as unknown as {
      observedAttributes: readonly string[];
    };
    // What is selected at the start is only read then, so it is not observed.
    const more = ["option", "toggle"].includes(name) ? ["selected"] : [];
    // The button also passes on what ARIA has, as every button does.
    const own = observedAttributes.filter((one) => !one.startsWith("aria-"));
    return [`cuttle-${name}`, [...new Set([...own, ...more])].toSorted()];
  });
  const described = Object.entries(REFERENCE).map(([tag, { attributes = {} }]) => [
    tag,
    Object.keys(attributes).toSorted(),
  ]);
  expect(sorted(described)).toEqual(sorted(real));
});
