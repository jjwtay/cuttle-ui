/** The combobox: typing, choosing, the keyboard, forms, chips, and choices from a server. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ComboboxSearchDetail, CuttleCombobox } from "../src/combobox.js";
import "../src/combobox.js";
import "../src/dialog.js";
import { isFoundIn } from "../src/internal/combobox/find.js";
import type { CuttleOption } from "../src/select.js";
import { setStyleTheme } from "../src/theme.js";
import { shadcn } from "../src/themes/shadcn.js";
import { entries, inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const OPTIONS = `<cuttle-option value="no">Norway</cuttle-option>
  <cuttle-option value="se">Sweden</cuttle-option>
  <cuttle-option value="dk" disabled>Denmark</cuttle-option>
  <cuttle-option value="br">São Paulo</cuttle-option>`;
const combobox = (attributes = "", inner = OPTIONS): Promise<CuttleCombobox> =>
  mount(
    `<form><cuttle-combobox name="place" label="Place" ${attributes}>${inner}</cuttle-combobox></form><button>After</button>`,
    "cuttle-combobox",
  );
const inputOf = (box: CuttleCombobox): HTMLInputElement => inside(box, "#input");
const shown = (box: CuttleCombobox): string[] =>
  [...box.querySelectorAll<CuttleOption>("cuttle-option")]
    .filter((option) => option.checkVisibility())
    .map(({ label }) => label);
const chips = (box: CuttleCombobox): string[] =>
  [...(box.shadowRoot?.querySelectorAll('[part="chip"]') ?? [])].map((chip) =>
    chip.textContent.trim(),
  );
const status = (box: CuttleCombobox): string => inside(box, "[role=status]").textContent;
const currentOf = (box: CuttleCombobox): string | undefined =>
  inputOf(box).ariaActiveDescendantElement?.textContent;
const keys = async (box: CuttleCombobox, text: string): Promise<void> => {
  await userEvent.keyboard(text);
  await rendered(box);
  await rendered(box);
};
const form = (): HTMLFormElement => document.querySelector("form") as HTMLFormElement;
const heard = (box: CuttleCombobox): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change", "cuttle-open", "cuttle-close"])
    box.addEventListener(type, () => events.push(type));
  return events;
};

beforeEach(async () => {
  setStyleTheme(shadcn);
  await page.viewport(800, 700);
});
afterEach(() => {
  document.body.innerHTML = "";
});

it("finds text without capitals and accents", () => {
  expect(isFoundIn("São Paulo", "sao")).toBe(true);
  expect(isFoundIn("Sao Paulo", "SÃO  p")).toBe(true);
  expect(isFoundIn("Norway", "way")).toBe(true);
  expect(isFoundIn("Norway", "x")).toBe(false);
});

describe("a combobox for one choice", () => {
  it("shows what fits while typing, and Enter takes the first", async () => {
    const box = await combobox();
    const events = heard(box);
    box.focus();
    await keys(box, "sao");
    expect(shown(box)).toEqual(["São Paulo"]);
    expect(currentOf(box)).toBe("São Paulo");
    expect(status(box)).toBe("Results: 1");
    expect(events).toEqual(["cuttle-open"]);
    await keys(box, "{Enter}");
    expect(box.value).toBe("br");
    expect(inputOf(box).value).toBe("São Paulo");
    expect(events).toEqual(["cuttle-open", "cuttle-close", "input", "change"]);
    expect(entries(form())).toEqual([["place", "br"]]);
    expect(document.activeElement).toBe(box);
  });

  it("goes through the list with the arrows, past what is disabled", async () => {
    const box = await combobox('value="se"');
    box.focus();
    await keys(box, "{ArrowDown}");
    expect(currentOf(box)).toBe("Sweden");
    expect(shown(box)).toHaveLength(4);
    await keys(box, "{ArrowDown}");
    expect(currentOf(box)).toBe("São Paulo");
    await keys(box, "{ArrowDown}");
    expect(currentOf(box)).toBe("Norway");
    expect(box.querySelector("cuttle-option")?.matches(":state(current)")).toBe(true);
    await keys(box, "{Enter}");
    expect(box.value).toBe("no");
    expect(currentOf(box)).toBeUndefined();
  });

  it("starts at what is chosen, also after opening with the mouse", async () => {
    const box = await combobox('value="se"');
    await userEvent.click(inputOf(box));
    expect(currentOf(box)).toBeUndefined();
    await keys(box, "{ArrowUp}");
    expect(currentOf(box)).toBe("Sweden");
  });

  it("puts back the last choice when half a text is left, and none when it is empty", async () => {
    const box = await combobox('value="se"');
    const events = heard(box);
    await userEvent.click(inputOf(box));
    await keys(box, "nor");
    expect(inputOf(box).value).toBe("nor");
    await userEvent.tab();
    await rendered(box);
    expect(inputOf(box).value).toBe("Sweden");
    expect(box.value).toBe("se");
    expect(events).toEqual(["cuttle-open", "cuttle-close"]);
    await userEvent.click(inputOf(box));
    await keys(box, "{Backspace}");
    await userEvent.tab();
    expect(box.value).toBe("");
    expect(events.slice(2)).toEqual(["cuttle-open", "cuttle-close", "input", "change"]);
  });

  it("closes with Escape, and then puts back the choice, and a dialog stays open", async () => {
    await mount(`<cuttle-dialog open><cuttle-combobox label="Place" value="se">${OPTIONS}
      </cuttle-combobox></cuttle-dialog>`);
    const box = document.querySelector("cuttle-combobox") as CuttleCombobox;
    box.focus();
    await userEvent.click(inputOf(box));
    await keys(box, "nor{Escape}");
    expect(box.open).toBe(false);
    expect(inputOf(box).value).toBe("nor");
    await keys(box, "{Escape}");
    expect(inputOf(box).value).toBe("Sweden");
    expect(document.querySelector("cuttle-dialog")?.open).toBe(true);
  });

  it.each(THEMES)("works with the mouse anywhere in its box in $name", async (theme) => {
    setStyleTheme(theme);
    const box = await combobox("clearable");
    const arrow = inside(box, "[part=arrow]");
    await userEvent.click(arrow);
    await expect.poll(() => shown(box)).toHaveLength(4);
    expect(document.activeElement).toBe(box);
    await userEvent.click(arrow);
    expect(box.open).toBe(false);
    await userEvent.click(inputOf(box));
    await userEvent.click(box.querySelector('[value="no"]') as Element);
    expect(box.value).toBe("no");
    expect(document.activeElement).toBe(box);
    await rendered(box);
    await userEvent.click(page.getByRole("button", { name: "Clear" }));
    expect(box.value).toBe("");
    expect(box.open).toBe(false);
    expect(document.activeElement).toBe(box);
  });

  it("says when nothing is found, and Enter does not send the form", async () => {
    const box = await combobox();
    const sent = vi.fn((event: Event) => event.preventDefault());
    form().addEventListener("submit", sent);
    box.focus();
    await keys(box, "xyz");
    expect(status(box)).toBe("Nothing found");
    expect(inside(box, "[part=empty]").checkVisibility()).toBe(true);
    await keys(box, "{Enter}");
    await keys(box, "{Escape}{Escape}{Enter}");
    await vi.waitFor(() => expect(sent).toHaveBeenCalledOnce());
  });

  it("needs a value when it is required, and goes back to the markup", async () => {
    const box = await combobox("required", OPTIONS.replace('"se"', '"se" selected'));
    expect(box.value).toBe("se");
    box.value = "";
    expect(box.validity.valueMissing).toBe(true);
    form().reset();
    await rendered(box);
    expect(box.value).toBe("se");
    expect(inputOf(box).value).toBe("Sweden");
  });
});

describe("a combobox for several choices", () => {
  it("shows them as chips, and stays open", async () => {
    const box = await combobox("multiple");
    const events = heard(box);
    box.focus();
    await keys(box, "swe{Enter}");
    expect(chips(box)).toEqual(["Sweden"]);
    expect(status(box)).toBe("Added: Sweden");
    expect(inputOf(box).value).toBe("");
    expect(shown(box)).toHaveLength(4);
    await keys(box, "nor{Enter}");
    // In the order of choosing.
    expect(box.values).toEqual(["se", "no"]);
    expect(entries(form())).toEqual([
      ["place", "se"],
      ["place", "no"],
    ]);
    await keys(box, "swe{Enter}");
    expect(box.values).toEqual(["no"]);
    expect(status(box)).toBe("Removed: Sweden");
    expect(events.filter((type) => type === "change")).toHaveLength(3);
    expect(events).not.toContain("cuttle-close");
  });

  it("goes to the chips with the keyboard, and removes them", async () => {
    const box = await combobox("multiple");
    box.values = ["no", "se", "br"];
    await rendered(box);
    box.focus();
    const focused = (): string | undefined => box.shadowRoot?.activeElement?.textContent.trim();
    expect(box.shadowRoot?.activeElement?.id).toBe("input");
    await keys(box, "{Backspace}");
    expect(focused()).toBe("São Paulo");
    expect(box.values).toHaveLength(3);
    await keys(box, "{ArrowLeft}{ArrowLeft}");
    expect(focused()).toBe("Norway");
    await keys(box, "{Delete}");
    expect(chips(box)).toEqual(["Sweden", "São Paulo"]);
    expect(focused()).toBe("Sweden");
    await keys(box, "{ArrowRight}{Backspace}");
    expect(chips(box)).toEqual(["Sweden"]);
    expect(box.shadowRoot?.activeElement?.id).toBe("input");
  });

  it("skips the chips with Tab", async () => {
    const box = await combobox("multiple value=no");
    await userEvent.tab();
    expect(document.activeElement).toBe(box);
    expect(box.shadowRoot?.activeElement?.id).toBe("input");
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
  });

  it("removes a chip with the mouse, with an icon of the page in every chip", async () => {
    const box = await combobox(
      "multiple",
      `${OPTIONS}<svg slot="remove-icon" viewBox="0 0 24 24"><path d="M5 5h9v9z" /></svg>`,
    );
    box.values = ["no", "se"];
    await rendered(box);
    expect(box.shadowRoot?.querySelectorAll('cuttle-chip svg[slot="remove-icon"]')).toHaveLength(2);
    await userEvent.click(page.getByRole("button", { name: "Remove Norway" }));
    expect(box.values).toEqual(["se"]);
    expect(box.open).toBe(false);
    await rendered(box);
    expect(chips(box)).toEqual(["Sweden"]);
  });

  it.each(THEMES)("is as high with one row of chips as without in $name", async (theme) => {
    setStyleTheme(theme);
    for (const size of ["small", "medium", "large"]) {
      const box = await combobox(`multiple size=${size}`);
      const height = (): number => inside(box, "[part=control]").getBoundingClientRect().height;
      const empty = height();
      box.values = ["no"];
      await rendered(box);
      expect(Math.abs(height() - empty), size).toBeLessThanOrEqual(2.5);
    }
  });
});

describe("a combobox with choices from a server", () => {
  it("tells the page what to search for once, and keeps what was chosen", async () => {
    const box = await combobox('filter="none" multiple', "");
    const searched: string[] = [];
    box.addEventListener("cuttle-search", (event) => {
      const { text } = (event as CustomEvent<ComboboxSearchDetail>).detail;
      searched.push(text);
      box.innerHTML = text ? `<cuttle-option value="1">${text} city</cuttle-option>` : "";
    });
    box.focus();
    await keys(box, "os");
    expect(searched).toEqual([]);
    await vi.waitFor(() => expect(searched).toEqual(["os"]));
    await expect.poll(() => currentOf(box)).toBe("os city");
    await keys(box, "{Enter}");
    await vi.waitFor(() => expect(searched).toEqual(["os", ""]));
    await rendered(box);
    expect(box.querySelector("cuttle-option")).toBeNull();
    expect(chips(box)).toEqual(["os city"]);
    expect(entries(form())).toEqual([["place", "1"]]);
  });

  it("shows that it is loading, and nothing before there is something to show", async () => {
    const box = await combobox('filter="none"', "");
    await userEvent.click(inputOf(box));
    const popup = inside(box, "[part=popup]");
    expect(popup.matches(":popover-open")).toBe(false);
    box.loading = true;
    await rendered(box);
    expect(popup.matches(":popover-open")).toBe(true);
    expect(popup.innerText.trim()).toBe("Loading");
    expect(box.matches(":state(loading)")).toBe(true);
  });
});
