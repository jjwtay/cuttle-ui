/** The room that the designs to choose a time from need, in every theme. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

import type { CuttleDateTimePicker } from "../src/date-time-picker.js";
import "../src/date-time-picker.js";
import { setStyleTheme } from "../src/theme.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const VIEWS = ["tiles", "wheels", "clock", "list", "arrows", "columns"];

afterEach(async () => {
  document.body.innerHTML = "";
  await page.viewport(1000, 800);
});

describe.each(THEMES)("in $name", (theme) => {
  beforeEach(() => setStyleTheme(theme));
  it.each(VIEWS)("everything fits, beside the days and without room for that: %s", async (view) => {
    for (const more of ['locale="en-GB"', 'locale="en-US"', 'locale="en-US" seconds'])
      for (const width of [1000, 700, 600, 360]) {
        await page.viewport(width, 740);
        const picker = await mount<CuttleDateTimePicker>(
          `<cuttle-date-time-picker label="Starts" value="2026-12-30T14:30" time-view="${view}" ${more}></cuttle-date-time-picker>`,
        );
        inside(picker, '[part="toggle"]').click();
        await rendered(picker);
        const popup = inside(picker, '[part="popup"]');
        const say = `${more}, ${width}`;
        await vi.waitFor(() => {
          const time = inside(picker, '[part="time"]').getBoundingClientRect();
          const box = popup.getBoundingClientRect();
          const days = inside(picker, "cuttle-calendar").getBoundingClientRect();
          expect(popup.scrollWidth, say).toBeLessThanOrEqual(popup.clientWidth);
          expect(box.right, say).toBeLessThanOrEqual(width);
          expect(time.left, say).toBeGreaterThanOrEqual(box.left - 1);
          expect(time.right, say).toBeLessThanOrEqual(box.right + 1);
          if (width === 1000) expect(time.left, say).toBeGreaterThanOrEqual(days.right - 1);
        });
      }
  });
});
