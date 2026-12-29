import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { CuttleButton } from "../src/button.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { shadcn } from "../src/themes/shadcn.js";
import { THEMES } from "./themes.js";

const mount = async (html: string): Promise<CuttleButton> => {
  document.body.innerHTML = html;
  const element = document.querySelector("cuttle-button");
  if (!element) throw new Error("There is no cuttle-button in the markup");
  await element.updateComplete;
  return element;
};
const inner = (element: CuttleButton): HTMLButtonElement => {
  const button = element.shadowRoot?.querySelector("button");
  if (!button) throw new Error("The button has not rendered");
  return button;
};
/** Waits until transitions have ended, so that computed colors are final. */
const settled = async (element: CuttleButton): Promise<void> => {
  await Promise.all(
    inner(element)
      .getAnimations()
      .map((animation) => animation.finished.catch(() => {})),
  );
};

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const background = (element: CuttleButton): string =>
  getComputedStyle(inner(element)).backgroundColor;
const ripples = (element: CuttleButton): number =>
  element.shadowRoot?.querySelector('[part="effects"]')?.childElementCount ?? -1;
const press = (element: CuttleButton): boolean =>
  inner(element).dispatchEvent(
    new PointerEvent("pointerdown", {
      bubbles: true,
      composed: true,
      button: 0,
      pointerType: "mouse",
    }),
  );

describe("a button", () => {
  it("is neutral, solid, medium and does not submit by default", async () => {
    const button = await mount("<cuttle-button>Save</cuttle-button>");
    expect([button.intent, button.variant, button.size, button.type]).toEqual([
      "neutral",
      "solid",
      "medium",
      "button",
    ]);
    expect(button.getAttributeNames()).toEqual([]);
  });

  it("keeps its reactive properties on the prototype", async () => {
    const button = await mount("<cuttle-button>Save</cuttle-button>");
    for (const name of [
      "intent",
      "variant",
      "size",
      "type",
      "disabled",
      "iconOnly",
      "name",
      "value",
    ])
      expect(Object.hasOwn(button, name), name).toBe(false);
  });

  it("shows a changed property", async () => {
    const button = await mount("<cuttle-button>Save</cuttle-button>");
    button.intent = "danger";
    button.variant = "outline";
    button.size = "large";
    await button.updateComplete;
    expect(button.getAttribute("intent")).toBe("danger");
    expect({ ...inner(button).dataset }).toMatchObject({ variant: "outline", size: "large" });
  });

  it("can be clicked with the mouse, Enter, Space and click()", async () => {
    const button = await mount("<cuttle-button>Save</cuttle-button>");
    const clicked = vi.fn();
    button.addEventListener("click", clicked);
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    button.click();
    expect(clicked).toHaveBeenCalledTimes(4);
  });

  it.each([
    ["itself", "<cuttle-button disabled>Save</cuttle-button>"],
    ["its fieldset", "<fieldset disabled><cuttle-button>Save</cuttle-button></fieldset>"],
  ])("cannot be used when %s is disabled", async (_, html) => {
    const button = await mount(html);
    const clicked = vi.fn();
    button.addEventListener("click", clicked);
    button.click();
    button.focus();
    expect(clicked).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(button);
    expect(inner(button).disabled).toBe(true);
    expect(getComputedStyle(button).pointerEvents).toBe("none");
  });

  it("gives its ARIA attributes to the real button", async () => {
    const button = await mount('<cuttle-button aria-label="Close" icon-only>x</cuttle-button>');
    expect(inner(button).getAttribute("aria-label")).toBe("Close");
    button.setAttribute("aria-expanded", "true");
    button.removeAttribute("aria-label");
    await button.updateComplete;
    expect(inner(button).getAttribute("aria-expanded")).toBe("true");
    expect(inner(button).hasAttribute("aria-label")).toBe(false);
  });

  it("stays pressed while it is active, and says so", async () => {
    const host = await mount("<cuttle-button active>Mute</cuttle-button>");
    const button = inner(host);
    expect(button.hasAttribute("data-active")).toBe(true);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(host.matches(":state(active)")).toBe(true);
    // The page decides, not the click.
    host.click();
    await host.updateComplete;
    expect(host.hasAttribute("active")).toBe(true);
    host.active = false;
    await host.updateComplete;
    expect(host.hasAttribute("active")).toBe(false);
    expect(button.hasAttribute("data-active")).toBe(false);
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });

  it.each(THEMES)("can be read when it is active and disabled in $name", async (theme) => {
    setStyleTheme(theme);
    const looks: string[] = [];
    for (const state of ["active", "active disabled"]) {
      const host = await mount(`<cuttle-button intent="primary" ${state}>Mute</cuttle-button>`);
      const { backgroundColor, opacity } = getComputedStyle(inner(host));
      looks.push(`${backgroundColor} ${opacity}`);
    }
    // Either the whole button fades, or its fill does, but never only its text.
    expect(looks[1]).not.toBe(looks[0]);
  });

  it("does not say that it is pressed when it never was, or when it is something else", async () => {
    const plain = await mount("<cuttle-button>Save</cuttle-button>");
    expect(inner(plain).hasAttribute("aria-pressed")).toBe(false);
    const page = await mount(`<cuttle-button active aria-current="page">Home</cuttle-button>`);
    expect(inner(page).hasAttribute("aria-pressed")).toBe(false);
  });

  it("knows whether it has something at its start and end", async () => {
    const button = await mount("<cuttle-button><svg slot='start'></svg>Save</cuttle-button>");
    await vi.waitFor(() => expect("hasStart" in inner(button).dataset).toBe(true));
    expect("hasEnd" in inner(button).dataset).toBe(false);
  });
});

describe("a button in a form", () => {
  const FORM = `<form><input name="a" value="1" />
    <cuttle-button type="TYPE" name="action" value="save">Save</cuttle-button></form>`;

  it("submits it, with its own name and value", async () => {
    const button = await mount(FORM.replace("TYPE", "submit"));
    const sent: string[][] = [];
    button.form?.addEventListener("submit", (event) => {
      event.preventDefault();
      sent.push([...new FormData(button.form ?? undefined).entries()].map(String));
    });
    await userEvent.click(button);
    // The button waits for other listeners, which could cancel the click.
    await vi.waitFor(() => expect(sent).toEqual([["a,1", "action,save"]]));
    expect(new FormData(button.form ?? undefined).has("action")).toBe(false);
  });

  it("does not submit when the click was canceled", async () => {
    const button = await mount(FORM.replace("TYPE", "submit"));
    const submitted = vi.fn((event: Event) => event.preventDefault());
    button.form?.addEventListener("submit", submitted);
    button.addEventListener("click", (event) => event.preventDefault());
    await userEvent.click(button);
    // Longer than the button waits for other listeners.
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(submitted).not.toHaveBeenCalled();
  });

  it("resets it", async () => {
    const button = await mount(FORM.replace("TYPE", "reset"));
    const input = document.querySelector("input");
    if (input) input.value = "2";
    await userEvent.click(button);
    await vi.waitFor(() => expect(input?.value).toBe("1"));
  });
});

describe("the look of a button", () => {
  it("comes from the theme, also when that changes later", async () => {
    const button = await mount('<cuttle-button intent="primary">Save</cuttle-button>');
    await settled(button);
    expect(background(button)).toBe("rgb(25, 118, 210)");
    expect(getComputedStyle(inner(button)).textTransform).toBe("uppercase");
    setStyleTheme(shadcn);
    await settled(button);
    expect(background(button)).toBe("rgb(23, 23, 23)");
    expect(getComputedStyle(inner(button)).textTransform).toBe("none");
    expect(inner(button).getBoundingClientRect().height).toBe(36);
  });

  it("has the size of the original in Material 2", async () => {
    const button = await mount("<cuttle-button>Save</cuttle-button>");
    expect(inner(button).getBoundingClientRect().height).toBeCloseTo(36.5, 1);
    expect(inner(button).getBoundingClientRect().width).toBeGreaterThanOrEqual(64);
  });

  it("follows a color theme on any element, and what it derives from it does too", async () => {
    document.body.innerHTML = `<cuttle-button intent="primary" variant="outline">A</cuttle-button>
      <div data-cuttle-color="dark"><cuttle-button intent="primary" variant="outline">B</cuttle-button>
      <div data-cuttle-color="light"><cuttle-button intent="primary" variant="outline">C</cuttle-button></div></div>`;
    const all = [...document.querySelectorAll("cuttle-button")];
    await Promise.all(all.map((button) => button.updateComplete));
    await Promise.all(all.map(settled));
    const [a, b, c] = all.map((button) => getComputedStyle(inner(button)));
    expect(a?.color).toBe("rgb(25, 118, 210)");
    expect(b?.color).toBe("rgb(144, 202, 249)");
    expect(b?.borderTopColor).not.toBe(a?.borderTopColor);
    expect(c?.borderTopColor).toBe(a?.borderTopColor);
  });

  it("can be changed by the page with a variable", async () => {
    const button = await mount(`<style>:root { --cuttle-color-primary: rgb(1, 2, 3); }</style>
      <cuttle-button intent="primary">Save</cuttle-button>`);
    await settled(button);
    expect(background(button)).toBe("rgb(1, 2, 3)");
  });

  it("is usable with a theme that has no variables or colors", async () => {
    setStyleTheme({ ...material2, variables: "", derived: "", colors: { light: "", dark: "" } });
    for (const variant of ["solid", "soft", "outline", "text"]) {
      const button = await mount(
        `<cuttle-button intent="warning" variant="${variant}">Save</cuttle-button>`,
      );
      await settled(button);
      const style = getComputedStyle(inner(button));
      expect(style.color, variant).not.toBe(style.backgroundColor);
      expect(style.color, variant).not.toBe("rgba(0, 0, 0, 0)");
      expect(style.fontSize, variant).not.toBe("0px");
    }
  });
});

describe("the ripple of Material 2", () => {
  it("starts on a press, and is gone some time after it", async () => {
    const button = await mount("<cuttle-button>Save</cuttle-button>");
    press(button);
    expect(ripples(button)).toBe(1);
    window.dispatchEvent(new PointerEvent("pointerup"));
    await vi.waitFor(() => expect(ripples(button)).toBe(0), { timeout: 2000 });
  });

  it("leaves nothing behind when the theme changes or the button is removed", async () => {
    const button = await mount("<cuttle-button>Save</cuttle-button>");
    press(button);
    setStyleTheme(shadcn);
    expect(ripples(button)).toBe(0);
    press(button);
    expect(ripples(button)).toBe(0);

    setStyleTheme(material2);
    const parent = button.parentElement;
    button.remove();
    press(button);
    expect(ripples(button)).toBe(0);
    parent?.append(button);
    await button.updateComplete;
    press(button);
    expect(ripples(button)).toBe(1);
  });
});

it("registers its tag once", () => {
  expect(customElements.get("cuttle-button")).toBe(CuttleButton);
});
