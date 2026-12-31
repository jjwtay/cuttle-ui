/** The meter: a value in a range, as a bar and as an arc, with limits or with parts. */
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import type { ChartSegment, CuttleMeter, MeterLimit } from "../src/meter.js";
import "../src/meter.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

const make = (attributes = "", content = ""): Promise<CuttleMeter> =>
  mount<CuttleMeter>(
    `<cuttle-meter lang="en" style="width: 200px" ${attributes}>${content}</cuttle-meter>`,
  );
const internalsOf = (element: Element): ElementInternals =>
  Reflect.get(element, "internals") as ElementInternals;
const textOf = (element: Element, part: string): string => {
  const place = inside(element, `[part~="${part}"]`);
  const slot = place.querySelector("slot");
  const given = slot?.assignedElements() ?? [];
  const text = given.length > 0 ? given.map((one) => one.textContent).join("") : place.textContent;
  return text.replaceAll(/\s+/g, " ").trim();
};
const all = (element: Element, part: string): HTMLElement[] => [
  ...(element.shadowRoot?.querySelectorAll<HTMLElement>(`[part~="${part}"]`) ?? []),
];
const LIMITS: readonly MeterLimit[] = [
  { from: 0, label: "Enough room" },
  { from: 90, intent: "danger", label: "Full soon" },
  { from: 75, intent: "warning", label: "Almost full" },
];

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("dir");
});

describe("a meter", () => {
  it("fills as much of the bar as the value is of the range", async () => {
    const element = await make('value="30" min="20" max="40"');
    const share = (): number =>
      inside(element, '[part="fill"]').getBoundingClientRect().width /
      inside(element, '[part="track"]').getBoundingClientRect().width;
    await vi.waitFor(() => expect(share()).toBeCloseTo(0.5, 1));
    element.value = 70;
    await vi.waitFor(() => expect(share()).toBeCloseTo(1, 1));
  });

  it("can be an arc", async () => {
    const element = await make('shape="arc" value="25"');
    expect(
      inside<SVGPathElement>(element, 'path[part="fill"]').getAttribute("stroke-dasharray"),
    ).toBe("25 200");
    const { width, height } = element.getBoundingClientRect();
    expect(width).toBeGreaterThan(height * 0.8);
  });

  it("shows the share, or the value and the most that it can be", async () => {
    const element = await make('label="Disk" value="310" max="500"');
    expect(textOf(element, "label")).toBe("Disk");
    expect(textOf(element, "value")).toBe("62%");
    element.shows = "value";
    element.unit = " GB";
    await rendered(element);
    expect(textOf(element, "value")).toBe("310 of 500 GB");
    element.labels = { value: "{value} von {max}" };
    element.format = (value) => value.toFixed(1);
    await rendered(element);
    expect(textOf(element, "value")).toBe("310.0 von 500.0 GB");
  });

  it("changes its color and its text at a limit, in any order", async () => {
    const element = await make('value="50"');
    element.limits = LIMITS;
    await rendered(element);
    const look = (): string[] => [
      textOf(element, "state"),
      getComputedStyle(inside(element, '[part="state"]')).color,
    ];
    const seen = [];
    for (const value of [50, 75, 95]) {
      element.value = value;
      await rendered(element);
      seen.push(look());
    }
    expect(seen.map(([text]) => text)).toEqual(["Enough room", "Almost full", "Full soon"]);
    expect(new Set(seen.map(([, color]) => color)).size).toBe(3);
    // The one at the start is not a line in the bar.
    expect(all(element, "limit")).toHaveLength(2);
  });

  it("says when it has no value", async () => {
    const element = await make('label="Disk"');
    expect(textOf(element, "value")).toBe("No value");
    expect(inside(element, '[part="fill"]').getBoundingClientRect().width).toBe(0);
  });

  it("fills from the right where a text starts there", async () => {
    document.documentElement.dir = "rtl";
    const element = await make('value="30"');
    const track = inside(element, '[part="track"]').getBoundingClientRect();
    expect(inside(element, '[part="fill"]').getBoundingClientRect().right).toBeCloseTo(track.right);
    element.shape = "arc";
    await rendered(element);
    expect(new DOMMatrix(getComputedStyle(inside(element, "svg")).transform).a).toBe(-1);
  });
});

describe("what a screen reader gets from a meter", () => {
  it("is its name, its value and what that means", async () => {
    const element = await make('label="Disk" value="80" max="100"');
    element.limits = LIMITS;
    await rendered(element);
    expect(internalsOf(element)).toMatchObject({
      role: "meter",
      ariaLabel: "Disk",
      ariaValueMin: "0",
      ariaValueMax: "100",
      ariaValueNow: "80",
      ariaValueText: "80%, Almost full",
    });
    element.value = 130;
    await rendered(element);
    expect(internalsOf(element).ariaValueNow).toBe("100");
  });

  it("follows what the page puts in a slot", async () => {
    const element = await make(
      'label="Disk" value="80"',
      `<b slot="label">Big disk</b><i slot="value">A lot</i><i slot="state">Clean up</i>`,
    );
    expect([textOf(element, "label"), textOf(element, "value"), textOf(element, "state")]).toEqual([
      "Big disk",
      "A lot",
      "Clean up",
    ]);
    expect(internalsOf(element)).toMatchObject({
      ariaLabel: "Big disk",
      ariaValueText: "A lot, Clean up",
    });
  });
});

describe("a meter with parts", () => {
  const PARTS: readonly ChartSegment[] = [
    { label: "Photos", value: 80 },
    { label: "Apps", value: 50, color: "rgb(1, 2, 3)" },
    { label: "Mail", value: 20 },
  ];
  const makeParts = async (): Promise<CuttleMeter> => {
    const element = await make('label="Storage" max="200" shows="value" unit=" GB"');
    element.segments = PARTS;
    await rendered(element);
    return element;
  };

  it("shows each of them, with a legend, and all of them together as the value", async () => {
    const element = await makeParts();
    const track = inside(element, '[part="track"]').getBoundingClientRect().width;
    const shares = all(element, "segment").map((one) => one.getBoundingClientRect().width / track);
    expect(shares.map((share) => Math.round(share * 20) / 20)).toEqual([0.4, 0.25, 0.1]);
    expect(textOf(element, "value")).toBe("150 of 200 GB");
    expect(
      all(element, "legend-item").map((one) => one.textContent.replaceAll(/\s+/g, " ").trim()),
    ).toEqual(["Photos 80 GB", "Apps 50 GB", "Mail 20 GB"]);
  });

  it("gives them the colors of series, or that of the app", async () => {
    const element = await makeParts();
    const colorsOf = (part: string): string[] =>
      all(element, part).map((one) => getComputedStyle(one).backgroundColor);
    expect(new Set(colorsOf("segment")).size).toBe(3);
    expect(colorsOf("segment")[1]).toBe("rgb(1, 2, 3)");
    expect(colorsOf("mark")).toEqual(colorsOf("segment"));
  });

  it("is a group for a screen reader, with a list", async () => {
    const element = await makeParts();
    expect(internalsOf(element)).toMatchObject({ role: "group", ariaValueNow: null });
    expect(internalsOf(element).ariaLabel).toBe("Storage");
    expect(inside(element, "ul").children).toHaveLength(3);
  });

  it("has patterns when the app wants them", async () => {
    const element = await makeParts();
    const shown = (): boolean[] =>
      [...(element.shadowRoot?.querySelectorAll('[part="segment"] svg') ?? [])].map((one) =>
        one.checkVisibility(),
      );
    expect(shown()).toEqual([false, false, false]);
    element.patterns = true;
    await rendered(element);
    expect(shown()).toEqual([true, true, true]);
  });
});

it("has types for its limits and its parts", () => {
  expectTypeOf<CuttleMeter["limits"]>().toEqualTypeOf<readonly MeterLimit[]>();
  expectTypeOf<CuttleMeter["segments"]>().toEqualTypeOf<readonly ChartSegment[]>();
  expectTypeOf<CuttleMeter["shows"]>().toEqualTypeOf<"share" | "value">();
});
