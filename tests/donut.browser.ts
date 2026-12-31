/** The donut: what it shows, and what a reader does with it. */
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { ChartSegment, CuttleDonut, DonutClickDetail } from "../src/donut.js";
import "../src/donut.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { material3 } from "../src/themes/material-3.js";
import { inside, mount, rendered } from "./helpers.js";

const VISITS = [
  { label: "Phone", value: 58 },
  { label: "Computer", value: 35, color: "rgb(1, 2, 3)" },
  { label: "Tablet", value: 4 },
  { label: "Watch", value: 3 },
];
const all = <T extends Element = HTMLElement>(element: Element, part: string): T[] => [
  ...(element.shadowRoot?.querySelectorAll<T>(`[part~="${part}"]`) ?? []),
];
const textsOf = (element: Element, part: string): string[] =>
  all(element, part).map((one) => one.textContent.replaceAll(/\s+/g, " ").trim());
const plotOf = (element: Element): HTMLElement => inside(element, '[part="plot"]');

const make = async (
  attributes = "",
  properties: Partial<CuttleDonut> = {},
  content = "",
): Promise<CuttleDonut> => {
  const element = await mount<CuttleDonut>(
    `<cuttle-donut lang="en" label="Visits" style="width: 500px" ${attributes}>${content}</cuttle-donut>`,
  );
  Object.assign(element, { segments: VISITS, ...properties });
  await rendered(element);
  return element;
};

beforeEach(() => setStyleTheme(material2));
afterEach(() => (document.body.innerHTML = ""));

describe("a donut", () => {
  it("shows its parts, and says what they are", async () => {
    const element = await make();
    expect(all(element, "slice")).toHaveLength(4);
    expect(textsOf(element, "legend-item")).toEqual([
      "Phone 58 58%",
      "Computer 35 35%",
      "Tablet 4 4%",
      "Watch 3 3%",
    ]);
    expect(textsOf(element, "middle")).toEqual(["100 Total"]);
    const fills = all(element, "slice").map((one) => getComputedStyle(one).fill);
    expect(new Set(fills).size).toBe(4);
    expect(fills[1]).toBe("rgb(1, 2, 3)");
  });

  it("is a pie without a hole and without a text in it", async () => {
    const element = await make('shape="pie"');
    expect(all(element, "middle")).toEqual([]);
    expect(all(element, "slice")[0]?.getAttribute("d")).toContain("L0,0Z");
  });

  it("puts small parts together when the app wants that", async () => {
    const element = await make('other-below="5"', { labels: { other: "The rest" } });
    expect(textsOf(element, "legend-item")).toEqual([
      "Phone 58 58%",
      "Computer 35 35%",
      "The rest (Tablet, Watch) 7 7%",
    ]);
  });

  it("writes its values as the app wants", async () => {
    const element = await make("", {
      format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 },
    });
    expect(textsOf(element, "legend-value")[0]).toBe("€58");
    expect(textsOf(element, "middle-value")).toEqual(["€100"]);
  });

  it("says when there is nothing to show", async () => {
    const element = await make("", { segments: [] });
    expect(textsOf(element, "empty")).toEqual(["No data"]);
    expect(all(element, "plot")).toEqual([]);
  });

  it("has corners as the theme says, also after another one is chosen", async () => {
    const element = await make();
    const before = inside(element, '[part="slice"]').getAttribute("d");
    setStyleTheme(material3);
    await rendered(element);
    expect(inside(element, '[part="slice"]').getAttribute("d")).not.toBe(before);
  });

  it("fits in a narrow place", async () => {
    const element = await make();
    element.style.width = "180px";
    await rendered(element);
    const { right } = element.getBoundingClientRect();
    for (const part of ["plot", "legend"])
      expect(all(element, part)[0]?.getBoundingClientRect().right).toBeLessThanOrEqual(right + 1);
  });

  it("fits a long sum in its hole", async () => {
    const element = await make("", { segments: [{ label: "All", value: 123_456_789_012 }] });
    const [plot, value] = ["plot", "middle-value"].map((part) =>
      inside(element, `[part="${part}"]`).getBoundingClientRect(),
    );
    // The hole is 66 of the 108 from the middle to the edge.
    expect(value?.width).toBeLessThan((plot?.width ?? 0) * (66 / 108));
  });

  it("has patterns when the app wants them", async () => {
    const element = await make();
    const over = inside(element, "svg .over");
    expect(over.checkVisibility()).toBe(false);
    element.patterns = true;
    await rendered(element);
    expect(over.checkVisibility()).toBe(true);
  });
});

describe("what a reader does with a donut", () => {
  it("shows the part under the mouse in the middle, and stands out", async () => {
    const element = await make();
    const [, computer] = all(element, "slice");
    computer?.dispatchEvent(new PointerEvent("pointermove", { bubbles: true }));
    await rendered(element);
    expect(textsOf(element, "middle")).toEqual(["35 Computer"]);
    expect(textsOf(element, "slice-active")).toHaveLength(1);
    expect(textsOf(element, "legend-item-active")).toEqual(["Computer 35 35%"]);
    inside(element, '[part="base"]').dispatchEvent(new PointerEvent("pointerleave"));
    await rendered(element);
    expect(textsOf(element, "middle")).toEqual(["100 Total"]);
  });

  it("does the same with its name in the legend", async () => {
    const element = await make();
    all(element, "legend-item")[2]?.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true }),
    );
    await rendered(element);
    expect(textsOf(element, "middle")).toEqual(["4 Tablet"]);
  });

  it("goes through it with the arrow keys, which a screen reader reads", async () => {
    const element = await make();
    const plot = plotOf(element);
    expect(plot.getAttribute("role")).toBe("slider");
    expect(plot.getAttribute("aria-label")).toBe("Visits");
    expect(plot.getAttribute("aria-valuetext")).toContain("4 parts");
    element.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await rendered(element);
    expect(plot.getAttribute("aria-valuetext")).toBe("Computer: 35, 35%");
    // After the last one comes the first one: it is a circle.
    await userEvent.keyboard("{End}{ArrowRight}");
    await rendered(element);
    expect(plot.getAttribute("aria-valuetext")).toBe("Phone: 58, 58%");
    await userEvent.keyboard("{Escape}");
    await rendered(element);
    expect(textsOf(element, "middle")).toEqual(["100 Total"]);
  });

  it("keeps what the keys have chosen while the mouse lies still on it", async () => {
    const element = await make();
    await userEvent.hover(all(element, "legend-item")[0] as Element);
    element.focus();
    await userEvent.keyboard("{End}");
    // What is under the mouse is another one now, without a move of the mouse.
    element.style.marginTop = "30px";
    await rendered(element);
    await new Promise((done) => setTimeout(done, 200));
    expect(textsOf(element, "middle")).toEqual(["3 Watch"]);
  });

  it("keeps showing a part after a finger is lifted", async () => {
    const element = await make();
    const finger = { bubbles: true, pointerType: "touch" };
    all(element, "slice")[1]?.dispatchEvent(new PointerEvent("pointerdown", finger));
    inside(element, '[part="base"]').dispatchEvent(new PointerEvent("pointerleave", finger));
    await rendered(element);
    expect(textsOf(element, "middle")).toEqual(["35 Computer"]);
  });

  it("tells the page which part is pressed, also with Enter", async () => {
    const element = await make('other-below="5"');
    const pressed = vi.fn<(detail: DonutClickDetail) => void>();
    element.addEventListener("cuttle-click", (event) =>
      pressed((event as CustomEvent<DonutClickDetail>).detail),
    );
    all(element, "slice")[1]?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    element.focus();
    await userEvent.keyboard("{Enter}{End}{Enter}");
    expect(pressed.mock.calls.map(([{ segments }]) => segments)).toEqual([
      [VISITS[1]],
      [VISITS[2], VISITS[3]],
    ]);
  });
});

it("is named by what the page puts in its slots, which also changes the middle", async () => {
  const element = await make(
    "",
    {},
    `<b slot="label">All visits</b><b slot="value">100K</b><span slot="note">in 2026</span>`,
  );
  await rendered(element);
  expect(plotOf(element).getAttribute("aria-label")).toBe("All visits");
  for (const slot of element.children) expect(slot.checkVisibility()).toBe(true);
});

it("has types for its parts and its event", () => {
  expectTypeOf<CuttleDonut["segments"]>().toEqualTypeOf<readonly ChartSegment[]>();
  expectTypeOf<DonutClickDetail["segments"]>().toEqualTypeOf<readonly ChartSegment[]>();
});
