/** What sticks out of the first thing in a dialog is not cut off, such as a label on its border. */
import { afterEach, describe, expect, it } from "vitest";

import "../src/dialog.js";
import "../src/drawer.js";
import "../src/sheet.js";
import "../src/text-field.js";
import { setStyleTheme } from "../src/theme.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

afterEach(() => {
  document.body.innerHTML = "";
});

describe.each(["dialog", "drawer", "sheet"])("the content of a %s", (name) => {
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "shows all of the field at its start in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      for (const title of ["", `<span slot="title">Title</span>`]) {
        const element = await mount<HTMLElement & { show: () => void }>(
          `<cuttle-${name}>${title}<cuttle-text-field label="Name" value="Kim"></cuttle-text-field></cuttle-${name}>`,
        );
        element.show();
        await rendered(element);
        const field = element.querySelector("cuttle-text-field");
        if (!field) throw new Error("There is no field");
        await rendered(field);
        await Promise.all(element.shadowRoot?.getAnimations().map((one) => one.finished) ?? []);
        const content = inside(element, '[part="content"]');
        if (getComputedStyle(content).overflowY === "visible") continue;
        const label = inside(field, '[part="label"]').getBoundingClientRect();
        expect(label.height).toBeGreaterThan(0);
        expect(label.top).toBeGreaterThanOrEqual(content.getBoundingClientRect().top);
      }
    },
  );
});
