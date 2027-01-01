import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import type { CuttleTree, CuttleTreeItem, TreeLoadDetail, TreeToggleDetail } from "../src/tree.js";
import "../src/tree.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const FILES = `<cuttle-tree label="Files">
  <cuttle-tree-item value="images" id="images">Images
    <cuttle-tree-item value="logo" id="logo">logo.svg</cuttle-tree-item>
    <cuttle-tree-item value="old" id="old">Old
      <cuttle-tree-item value="photo" id="photo">photo.jpg</cuttle-tree-item>
    </cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="locked" id="locked" disabled>Locked
    <cuttle-tree-item value="secret" id="secret">secret.txt</cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="readme" id="readme">readme.md</cuttle-tree-item>
</cuttle-tree>`;

const item = (id: string): CuttleTreeItem => {
  const found = document.querySelector<CuttleTreeItem>(`#${id}`);
  if (!found) throw new Error(`There is no row ${id}`);
  return found;
};
const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of document.body.querySelectorAll("*")) await rendered(element);
};
const tree = async (html = FILES): Promise<CuttleTree> => {
  const element = await mount<CuttleTree>(html, "cuttle-tree");
  await settled();
  return element;
};
const press = async (keys: string): Promise<void> => {
  await userEvent.keyboard(keys);
  await settled();
};
const focused = (): string | undefined => document.activeElement?.id;
const stops = (): string[] =>
  [...document.querySelectorAll<CuttleTreeItem>("cuttle-tree-item")]
    .filter(({ tabIndex }) => tabIndex === 0)
    .map(({ id }) => id);
const leftOf = (id: string): number =>
  inside(item(id), '[part="text"]').getBoundingClientRect().left;
const widthOf = (id: string): number =>
  inside(item(id), '[part="row"]').getBoundingClientRect().width;
/** What the browser is told, which no attribute shows. */
const told = (element: Element): ElementInternals =>
  (element as unknown as { internals: ElementInternals }).internals;
const guide = (): string => getComputedStyle(inside(item("images"), '[part="guide"]')).display;
const height = (): number => inside(item("logo"), '[part="row"]').offsetHeight;
const state = (id: string): string =>
  ["checked", "indeterminate", "selected"]
    .filter((name) => item(id).matches(`:state(${name})`))
    .join(" ");
const boxOf = (id: string): Element | null | undefined =>
  item(id).shadowRoot?.querySelector('[part="checkbox"]');
const busy = (): boolean => item("archive").matches(":state(loading)");
const said = (): string | undefined =>
  document
    .querySelector("cuttle-tree")
    ?.shadowRoot?.querySelector('[role="status"]')
    ?.textContent?.trim();
/** What a page does when it has them. */
const arrive = async (...names: readonly string[]): Promise<void> => {
  for (const name of names) {
    const row = document.createElement("cuttle-tree-item");
    [row.id, row.value, row.textContent] = [name, name, name];
    item("archive").append(row);
  }
  item("archive").lazy = false;
  await settled();
};
/** What the tree says, in order. */
const eventsOf = (element: Element): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change"]) element.addEventListener(type, () => events.push(type));
  for (const type of ["cuttle-open", "cuttle-close", "cuttle-load"])
    element.addEventListener(type, (event) => {
      const { detail } = event as CustomEvent<TreeToggleDetail>;
      events.push(`${type} ${detail.item.id}`);
    });
  return events;
};

describe("a row of a tree", () => {
  it("opens and closes with its arrow, and the tree says so", async () => {
    const element = await tree();
    const events = eventsOf(element);
    const around = eventsOf(document.body);
    expect(item("logo").checkVisibility()).toBe(false);
    inside(item("images"), '[part="arrow"]').click();
    await settled();
    expect(item("images").open).toBe(true);
    expect(item("logo").checkVisibility()).toBe(true);
    // Rows in rows open by themselves.
    inside(item("old"), '[part="arrow"]').click();
    inside(item("images"), '[part="arrow"]').click();
    await settled();
    expect(events).toEqual(["cuttle-open images", "cuttle-open old", "cuttle-close images"]);
    expect(around).toEqual([]);
    expect(element.values).toEqual([]);
  });

  it("does not say that it opens when the page does it", async () => {
    const events = eventsOf(await tree());
    item("images").open = true;
    await settled();
    expect(item("logo").checkVisibility()).toBe(true);
    expect(events).toEqual([]);
  });

  it("has an arrow only when there are rows in it, also later", async () => {
    await tree();
    const shown = (id: string): string =>
      getComputedStyle(inside(item(id), '[part="arrow"]')).visibility;
    expect([shown("images"), shown("readme")]).toEqual(["visible", "hidden"]);
    const added = document.createElement("cuttle-tree-item");
    added.textContent = "New";
    item("readme").append(added);
    await vi.waitFor(() => expect(shown("readme")).toBe("visible"));
    added.remove();
    await vi.waitFor(() => expect(shown("readme")).toBe("hidden"));
  });

  it("lies further from the edge in every level", async () => {
    await tree(
      FILES.replaceAll('id="images"', 'id="images" open').replace('id="old"', 'id="old" open'),
    );
    const step = leftOf("logo") - leftOf("images");
    expect(step).toBeGreaterThan(8);
    expect(leftOf("photo") - leftOf("logo")).toBeCloseTo(step, 0);
    // The whole width can be pressed.
    expect(widthOf("photo")).toBe(widthOf("images"));
  });

  it("can move to another place", async () => {
    await tree(FILES.replaceAll('id="images"', 'id="images" open'));
    document.querySelector("cuttle-tree")?.append(item("logo"));
    await settled();
    expect(item("logo").checkVisibility()).toBe(true);
    item("images").open = false;
    await settled();
    expect(item("logo").checkVisibility()).toBe(true);
  });
});

describe("choosing in a tree", () => {
  it("replaces the last choice, and says it once", async () => {
    const element = await tree();
    const events = eventsOf(element);
    item("readme").click();
    await settled();
    expect([element.value, element.values]).toEqual(["readme", ["readme"]]);
    item("readme").click();
    item("images").click();
    await settled();
    expect(events).toEqual(["input", "change", "input", "change"]);
    expect([item("readme").selected, item("images").selected]).toEqual([false, true]);
    expect(item("images").matches(":state(selected)")).toBe(true);
    // Choosing a row does not open it.
    expect(item("images").open).toBe(false);
  });

  it("starts with the value, or with the row that is selected", async () => {
    const element = await tree(FILES.replace("<cuttle-tree ", '<cuttle-tree value="readme" '));
    expect(item("readme").selected).toBe(true);
    element.value = "images";
    await settled();
    expect([item("readme").selected, item("images").selected]).toEqual([false, true]);
    const other = await tree(FILES.replace('id="readme"', 'id="readme" selected'));
    expect(other.values).toEqual(["readme"]);
    other.value = "";
    await settled();
    expect(item("readme").selected).toBe(false);
  });

  it("does not choose a disabled row, which can still be opened", async () => {
    const element = await tree();
    item("locked").click();
    item("locked").focus();
    await press("{Enter}");
    expect(element.values).toEqual([]);
    await press("{ArrowRight}");
    expect(item("locked").open).toBe(true);
    await press("{ArrowRight} ");
    expect(element.values).toEqual(["secret"]);
  });
});

describe("choosing several rows of a tree", () => {
  const SEVERAL = FILES.replace("<cuttle-tree ", "<cuttle-tree multiple ").replaceAll(
    'id="images"',
    'id="images" open',
  );

  it("checks everything in a row, and says it once", async () => {
    const element = await tree(SEVERAL);
    const events = eventsOf(element);
    item("images").click();
    await settled();
    expect(element.values).toEqual(["images", "logo", "old", "photo"]);
    expect(["images", "logo", "photo"].map(state)).toEqual(["checked", "checked", "checked"]);
    item("logo").focus();
    await press(" ");
    expect(element.values).toEqual(["old", "photo"]);
    expect(["images", "logo", "old"].map(state)).toEqual(["indeterminate", "", "checked"]);
    expect(events).toEqual(["input", "change", "input", "change"]);
    // It is not opened by that.
    expect(item("old").open).toBe(false);
  });

  it("tells a screen reader what is checked, and never that it is selected", async () => {
    await tree(SEVERAL.replace("multiple", 'multiple value="logo"'));
    expect(
      inside(document.querySelector("cuttle-tree") as Element, '[role="tree"]').ariaMultiSelectable,
    ).toBe("true");
    expect(["images", "logo", "old"].map((id) => told(item(id)).ariaChecked)).toEqual([
      "mixed",
      "true",
      "false",
    ]);
    expect(told(item("logo")).ariaSelected).toBe(null);
    // A disabled checkbox can still be on or off.
    expect([told(item("locked")).ariaChecked, told(item("locked")).ariaDisabled]).toEqual([
      "false",
      "true",
    ]);
  });

  it("starts with every row that is selected, and takes values from the page", async () => {
    const element = await tree(
      SEVERAL.replace('id="logo"', 'id="logo" selected').replace(
        'id="readme"',
        'id="readme" selected',
      ),
    );
    expect(element.values).toEqual(["logo", "readme"]);
    const events = eventsOf(element);
    element.values = ["images"];
    // At once, also before it shows.
    expect(element.values).toEqual(["images", "logo", "old", "photo"]);
    await settled();
    expect(state("photo")).toBe("checked");
    expect(events).toEqual([]);
  });

  it("checks a row that is added to a checked one", async () => {
    const element = await tree(SEVERAL.replace("multiple", 'multiple value="images"'));
    const added = document.createElement("cuttle-tree-item");
    added.value = "new";
    added.textContent = "New";
    item("images").append(added);
    await vi.waitFor(() => expect(added.matches(":state(checked)")).toBe(true));
    expect(element.values).toContain("new");
  });

  it("checks rows apart from each other when they are independent", async () => {
    const element = await tree(SEVERAL.replace("multiple", "multiple independent"));
    item("images").click();
    await settled();
    expect(element.values).toEqual(["images"]);
    expect(state("logo")).toBe("");
  });

  it("does not choose a disabled row", async () => {
    const element = await tree(SEVERAL);
    item("locked").click();
    item("locked").focus();
    await press("{Enter}");
    expect(element.values).toEqual([]);
  });

  it("uses the text of a row that has no value", async () => {
    const element = await tree(`<cuttle-tree label="A" multiple>
      <cuttle-tree-item>One</cuttle-tree-item><cuttle-tree-item>Two</cuttle-tree-item></cuttle-tree>`);
    element.querySelector("cuttle-tree-item")?.click();
    await settled();
    expect(element.values).toEqual(["One"]);
  });

  it.each(["", "multiple"])("only lets the ends be chosen, %s", async (multiple) => {
    const element = await tree(
      FILES.replace("<cuttle-tree ", `<cuttle-tree ends-only ${multiple} `),
    );
    const events = eventsOf(element);
    // Pressing a parent opens it, also when it is disabled.
    item("images").click();
    item("locked").click();
    await settled();
    expect([item("images").open, item("locked").open]).toEqual([true, true]);
    item("images").focus();
    await press("{Enter}");
    expect(item("images").open).toBe(false);
    await press(" {ArrowDown}{Enter}");
    expect(element.values).toEqual(["logo"]);
    expect(events).toEqual([
      "cuttle-open images",
      "cuttle-open locked",
      "cuttle-close images",
      "cuttle-open images",
      "input",
      "change",
    ]);
    expect(told(item("images")).ariaSelected).toBe(null);
    expect(told(item("images")).ariaChecked).toBe(null);
    expect([Boolean(boxOf("images")), Boolean(boxOf("logo"))]).toEqual([false, multiple !== ""]);
  });
});

describe("rows of a tree from a server", () => {
  const LAZY = `<cuttle-tree label="Files" loading-label="Getting it" loaded-label="There" retry-label="Again">
    <cuttle-tree-item value="archive" id="archive" lazy>Archive</cuttle-tree-item>
    <cuttle-tree-item value="readme" id="readme">readme.md</cuttle-tree-item></cuttle-tree>`;

  it("asks for them once, when the row opens, and shows that it is busy", async () => {
    const events = eventsOf(await tree(LAZY));
    // It can be opened, so it is a parent.
    expect(told(item("archive")).ariaExpanded).toBe("false");
    inside(item("archive"), '[part="arrow"]').click();
    await settled();
    expect(events).toEqual(["cuttle-open archive", "cuttle-load archive"]);
    expect([busy(), told(item("archive")).ariaBusy, said()]).toEqual([
      true,
      "true",
      "Archive: Getting it",
    ]);
    expect(inside(item("archive"), '[part="loading"]').checkVisibility()).toBe(true);
    // Closing and opening while it is busy does not ask again.
    inside(item("archive"), '[part="loading"]').click();
    inside(item("archive"), '[part="loading"]').click();
    await settled();
    expect(events.filter((one) => one.startsWith("cuttle-load"))).toHaveLength(1);
    await arrive("one", "two");
    expect([busy(), told(item("archive")).ariaBusy, said()]).toEqual([
      false,
      null,
      "Archive: There",
    ]);
    expect(item("one").checkVisibility()).toBe(true);
  });

  it("is an end when there is nothing in it", async () => {
    await tree(LAZY);
    item("archive").focus();
    await press("{ArrowRight}");
    await arrive();
    expect([busy(), told(item("archive")).ariaExpanded, focused()]).toEqual([
      false,
      null,
      "archive",
    ]);
  });

  it("asks when the page opens the row, but not while it does not show", async () => {
    const element = await tree(`<cuttle-tree label="A"><cuttle-tree-item id="top" value="top">Top
      <cuttle-tree-item id="archive" value="archive" lazy>Archive</cuttle-tree-item>
      </cuttle-tree-item></cuttle-tree>`);
    const events = eventsOf(element);
    item("archive").open = true;
    await settled();
    expect(events).toEqual([]);
    item("top").open = true;
    await settled();
    expect(events).toEqual(["cuttle-load archive"]);
  });

  it("shows what went wrong, and tries again", async () => {
    const element = await tree(LAZY);
    const events = eventsOf(element);
    item("archive").focus();
    await press("{ArrowRight}");
    item("archive").error = "No connection";
    await settled();
    expect(busy()).toBe(false);
    expect(item("archive").matches(":state(invalid)")).toBe(true);
    expect(inside(item("archive"), '[part="error"]').textContent).toContain("No connection");
    expect(said()).toBe("Archive: No connection");
    // A button in a row cannot be found, so the row says it, and Enter does it.
    expect(told(item("archive")).ariaLabel).toBe("Archive, No connection, Again");
    await press("{Enter}");
    expect([busy(), item("archive").error, element.values]).toEqual([true, "", []]);
    item("archive").error = "Still not";
    await settled();
    await userEvent.click(inside(item("archive"), '[part="retry"]'));
    await settled();
    expect(events).toEqual([
      "cuttle-open archive",
      "cuttle-load archive",
      "cuttle-load archive",
      "cuttle-load archive",
    ]);
    expect([focused(), busy(), element.values]).toEqual(["archive", true, []]);
    await arrive("one");
    expect(item("archive").matches(":state(invalid)")).toBe(false);
  });

  it("hides the error with the row closed, and goes in and out with the keyboard", async () => {
    await tree(LAZY);
    item("archive").focus();
    await press("{ArrowRight}{ArrowRight}");
    expect(focused()).toBe("archive");
    item("archive").error = "No connection";
    await settled();
    await press("{ArrowLeft}");
    expect(item("archive").open).toBe(false);
    expect(item("archive").shadowRoot?.querySelector('[part="error"]')).toBe(null);
    expect(told(item("archive")).ariaLabel).toBe("Archive");
  });

  it("does not open a row that is still to be loaded with a star", async () => {
    const events = eventsOf(await tree(LAZY));
    item("readme").focus();
    await press("*");
    expect(events).toEqual([]);
  });

  it("checks what arrives in a checked row", async () => {
    const element = await tree(LAZY.replace("<cuttle-tree ", "<cuttle-tree multiple "));
    item("archive").click();
    await settled();
    expect(element.values).toEqual(["archive"]);
    item("archive").open = true;
    await settled();
    await arrive("one", "two");
    expect(element.values).toEqual(["archive", "one", "two"]);
  });

  it("cannot be chosen when only ends can", async () => {
    const element = await tree(LAZY.replace("<cuttle-tree ", "<cuttle-tree ends-only "));
    item("archive").click();
    await settled();
    expect([element.values, busy()]).toEqual([[], true]);
  });
});

describe("the keyboard in a tree", () => {
  it("has one stop, at the chosen row or the first one", async () => {
    await tree();
    expect(stops()).toEqual(["images"]);
    await tree(FILES.replace("<cuttle-tree ", '<cuttle-tree value="readme" '));
    expect(stops()).toEqual(["readme"]);
    // What is chosen does not show, so the row around it is the closest.
    const element = await tree(FILES.replace("<cuttle-tree ", '<cuttle-tree value="photo" '));
    expect(stops()).toEqual(["images"]);
    element.focus();
    expect(focused()).toBe("images");
  });

  it("goes through the rows that show, and stops at the ends", async () => {
    const element = await tree();
    const events = eventsOf(element);
    element.focus();
    await press("{ArrowUp}");
    expect(focused()).toBe("images");
    await press("{ArrowDown}");
    expect(focused()).toBe("locked");
    expect(stops()).toEqual(["locked"]);
    await press("{End}{ArrowDown}");
    expect(focused()).toBe("readme");
    await press("{Home}");
    expect(focused()).toBe("images");
    item("locked").hidden = true;
    await press("{ArrowDown}");
    expect(focused()).toBe("readme");
    expect(events).toEqual([]);
  });

  it.each([
    ["ltr", "{ArrowRight}", "{ArrowLeft}"],
    ["rtl", "{ArrowLeft}", "{ArrowRight}"],
  ])("goes into a row and out of it in %s", async (direction, into, out) => {
    const element = await tree(`<div dir="${direction}">${FILES}</div>`);
    element.focus();
    await press(into);
    expect([focused(), item("images").open]).toEqual(["images", true]);
    await press(into);
    expect(focused()).toBe("logo");
    await press(into);
    expect(focused()).toBe("logo");
    await press(`{ArrowDown}${into}${into}`);
    expect(focused()).toBe("photo");
    await press(out);
    expect([focused(), item("old").open]).toEqual(["old", true]);
    await press(out);
    expect([focused(), item("old").open]).toEqual(["old", false]);
    await press(`${out}${out}`);
    expect([focused(), item("images").open]).toEqual(["images", false]);
    await press(out);
    expect(focused()).toBe("images");
  });

  it("chooses with Enter and space", async () => {
    const element = await tree();
    element.focus();
    await press("{Enter}");
    expect(element.value).toBe("images");
    await press("{End} ");
    expect(element.value).toBe("readme");
  });

  it("goes to what is typed, and opens the rows beside it with a star", async () => {
    const element = await tree();
    element.focus();
    await press("re");
    expect(focused()).toBe("readme");
    await press("*");
    expect([item("images").open, item("locked").open, item("old").open]).toEqual([
      true,
      true,
      false,
    ]);
    expect(focused()).toBe("readme");
  });

  it("leaves the keys of the browser and of a field in a row alone", async () => {
    await tree(`<cuttle-tree label="A"><cuttle-tree-item id="a">A <input /></cuttle-tree-item>
      <cuttle-tree-item id="b">B</cuttle-tree-item></cuttle-tree>`);
    const input = document.querySelector("input") as HTMLInputElement;
    input.focus();
    await press("b ");
    expect([input.value, document.activeElement]).toEqual(["b ", input]);
    item("a").focus();
    await press("{Control>}{ArrowDown}{/Control}");
    expect(focused()).toBe("a");
  });
});

describe("the focus in a tree", () => {
  it("brings an open row with many rows in it back into view", async () => {
    const rows = Array.from(
      { length: 30 },
      (_, at) => `<cuttle-tree-item>${at}</cuttle-tree-item>`,
    );
    const element = await tree(
      `<cuttle-tree style="height: 200px; overflow: auto"><cuttle-tree-item id="all" open>All${rows.join("")}</cuttle-tree-item></cuttle-tree>`,
    );
    element.scrollTop = 60;
    item("all").items[2]?.focus({ preventScroll: true });
    await press("{ArrowLeft}");
    expect(focused()).toBe("all");
    const row = inside(item("all"), '[part="row"]').getBoundingClientRect();
    expect(row.top).toBeGreaterThanOrEqual(element.getBoundingClientRect().top - 1);
    // Unless somebody asks for the focus without scrolling.
    element.scrollTop = 60;
    item("all").blur();
    item("all").focus({ preventScroll: true });
    await settled();
    expect(element.scrollTop).toBe(60);
  });

  it("goes to a row that closes around it", async () => {
    await tree(FILES.replaceAll('id="images"', 'id="images" open'));
    item("logo").focus();
    item("images").open = false;
    await settled();
    expect([focused(), stops()]).toEqual(["images", ["images"]]);
  });

  it("goes to the next row, or to the parent, when its row is removed", async () => {
    await tree(FILES.replaceAll('id="images"', 'id="images" open'));
    item("logo").focus();
    item("logo").remove();
    await vi.waitFor(() => expect(focused()).toBe("old"));
    item("old").remove();
    await vi.waitFor(() => expect(focused()).toBe("images"));
    expect(stops()).toEqual(["images"]);
  });

  it("is not taken when it is somewhere else", async () => {
    await tree(`${FILES}<button id="other">Other</button>`);
    item("images").focus();
    document.querySelector<HTMLElement>("#other")?.focus();
    await settled();
    item("images").remove();
    await vi.waitFor(() => expect(stops()).toEqual(["locked"]));
    expect(focused()).toBe("other");
  });
});

describe("a tree for a screen reader", () => {
  it("has the roles, names and states of the W3C", async () => {
    const element = await tree(FILES.replace("<cuttle-tree ", '<cuttle-tree value="readme" '));
    expect([
      inside(element, '[part="base"]').role,
      inside(element, '[part="base"]').ariaLabel,
    ]).toEqual(["tree", "Files"]);
    const { role, ariaLabel, ariaExpanded, ariaSelected } = told(item("images"));
    expect([role, ariaLabel, ariaExpanded, ariaSelected]).toEqual([
      "treeitem",
      "Images",
      "false",
      "false",
    ]);
    // An end is not a parent, so it says nothing about opening.
    expect([told(item("readme")).ariaExpanded, told(item("readme")).ariaSelected]).toEqual([
      null,
      "true",
    ]);
    // What cannot be chosen says nothing about it.
    expect([told(item("locked")).ariaSelected, told(item("locked")).ariaDisabled]).toEqual([
      null,
      "true",
    ]);
    expect(inside(item("images"), '[part="items"]').getAttribute("role")).toBe("group");
  });

  it("says that a disabled row is chosen when the page chose it", async () => {
    await tree(FILES.replace("<cuttle-tree ", '<cuttle-tree value="locked" '));
    expect(told(item("locked")).ariaSelected).toBe("true");
  });

  it("follows the text of a row, with what is at its end", async () => {
    await tree(`<cuttle-tree label="A"><cuttle-tree-item id="a"><svg slot="start"><title>No</title></svg>
      Mail <span slot="end">3 new</span></cuttle-tree-item></cuttle-tree>`);
    expect(told(item("a")).ariaLabel).toBe("Mail 3 new");
    const text = [...item("a").childNodes].find((node) =>
      node.textContent?.includes("Mail"),
    ) as Text;
    text.data = "Post";
    await vi.waitFor(() => expect(told(item("a")).ariaLabel).toBe("Post 3 new"));
  });
});

it("shows lines and small rows when asked", async () => {
  const element = await tree(FILES.replaceAll('id="images"', 'id="images" open'));
  const usual = height();
  expect(guide()).toBe("none");
  element.guides = true;
  element.size = "small";
  await settled();
  expect(guide()).not.toBe("none");
  expect(height()).toBeLessThan(usual);
});

it("does not draw a ripple in the rows around the one that is pressed", async () => {
  await tree(FILES.replaceAll('id="images"', 'id="images" open'));
  await userEvent.click(inside(item("logo"), '[part="text"]'));
  expect(inside(item("logo"), '[part="effects"]').childElementCount).toBeGreaterThan(0);
  expect(inside(item("images"), '[part="effects"]').childElementCount).toBe(0);
});

it("has types for what its events say", () => {
  expectTypeOf<TreeToggleDetail["item"]>().toEqualTypeOf<CuttleTreeItem>();
  expectTypeOf<TreeLoadDetail["item"]>().toEqualTypeOf<CuttleTreeItem>();
  expectTypeOf<CuttleTree["values"]>().toEqualTypeOf<readonly string[]>();
});

describe("a tree on a screen of 320 pixels wide, five levels deep", () => {
  const FIVE = `<cuttle-tree label="A" multiple guides>${["One", "Two", "Three", "Four"]
    .map((name) => `<cuttle-tree-item open>${name}`)
    .join("")}
    <cuttle-tree-item id="deep">Quarterly report<b slot="end">12</b></cuttle-tree-item>
    <cuttle-tree-item id="failed" lazy open error="The server could not be reached">Archive</cuttle-tree-item>
    ${"</cuttle-tree-item>".repeat(4)}</cuttle-tree>`;

  it.each(THEMES)("fits in $name", async (theme) => {
    const { innerWidth, innerHeight } = window;
    await page.viewport(320, 640);
    try {
      setStyleTheme(theme);
      await tree(FIVE);
      const { scrollWidth, clientWidth } = document.documentElement;
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
      const pieces = [
        inside(item("deep"), '[part="text"]'),
        item("deep").querySelector("b"),
        inside(item("failed"), '[part="error-text"]'),
        inside(item("failed"), '[part="retry"]'),
      ];
      for (const piece of pieces) {
        const { left, right } = piece?.getBoundingClientRect() ?? { left: -1, right: -1 };
        expect(left).toBeGreaterThanOrEqual(0);
        expect(right).toBeLessThanOrEqual(320);
      }
      // Room for a word, so that the text does not break in the middle of one.
      const text = inside(item("deep"), '[part="text"]');
      expect(text.getBoundingClientRect().width).toBeGreaterThanOrEqual(72);
    } finally {
      await page.viewport(innerWidth, innerHeight);
    }
  });
});
