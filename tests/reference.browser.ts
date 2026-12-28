import { expect, it } from "vitest";

import "../src/alert.js";
import "../src/badge.js";
import "../src/button.js";
import "../src/card.js";
import "../src/checkbox.js";
import "../src/dialog.js";
import "../src/menu.js";
import "../src/progress.js";
import "../src/radio-group.js";
import "../src/select.js";
import "../src/switch.js";
import "../src/tabs.js";
import "../src/text-field.js";
import "../src/textarea.js";
import "../src/toast.js";
import "../src/tooltip.js";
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
    // The selected option is only read at the start, so it is not observed.
    const more = name === "option" ? ["selected"] : [];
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
