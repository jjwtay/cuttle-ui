import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { CuttleAlert } from "../src/alert.js";
import "../src/alert.js";
import "../src/badge.js";
import type { CuttleCard } from "../src/card.js";
import "../src/card.js";
import type { CuttleDialog } from "../src/dialog.js";
import "../src/dialog.js";
import type { CuttleProgress } from "../src/progress.js";
import "../src/progress.js";
import type { CuttleTabs } from "../src/tabs.js";
import "../src/tabs.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { toast } from "../src/toast.js";
import { inside, mount, rendered } from "./helpers.js";

const shown = (): string[] =>
  [...document.querySelectorAll("cuttle-tab-panel")]
    .filter((panel) => panel.checkVisibility())
    .map((panel) => panel.textContent);

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("an alert", () => {
  it("goes away with its button, unless the page prevents it", async () => {
    const alert = await mount<CuttleAlert>("<cuttle-alert closable>Saved</cuttle-alert>");
    alert.addEventListener("cuttle-close", (event) => event.preventDefault(), { once: true });
    const close = inside(alert, '[part="close"]');
    expect(close.getAttribute("aria-label")).toBe("Close");
    close.click();
    expect(alert.hidden).toBe(false);
    close.click();
    expect(alert.hidden).toBe(true);
    expect(getComputedStyle(alert).display).toBe("none");
  });

  it("hides an empty title", async () => {
    const alert = await mount("<cuttle-alert>Saved</cuttle-alert>");
    const title = (): string => getComputedStyle(inside(alert, '[part="title"]')).display;
    expect(title()).toBe("none");
    alert.insertAdjacentHTML("beforeend", '<b slot="title">Done</b>');
    await vi.waitFor(() => expect(title()).toBe("block"));
  });
});

describe("a toast", () => {
  it("is shown above the page, and leaves after its time", async () => {
    const message = toast("Saved", { duration: 200 });
    const toaster = document.querySelector("cuttle-toaster") as HTMLElement;
    await rendered(toaster);
    await vi.waitFor(() =>
      expect(inside(toaster, '[part="base"]').matches(":popover-open")).toBe(true),
    );
    expect(message.isConnected).toBe(true);
    await vi.waitFor(() => expect(message.isConnected).toBe(false), { timeout: 2000 });
  });

  it("waits while the mouse is on it", async () => {
    const message = toast("Saved", { duration: 300 });
    message.dispatchEvent(new PointerEvent("pointerenter"));
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(message.isConnected).toBe(true);
    message.dispatchEvent(new PointerEvent("pointerleave"));
    await vi.waitFor(() => expect(message.isConnected).toBe(false), { timeout: 2000 });
  });

  it("runs its action, and leaves", async () => {
    const onClick = vi.fn();
    const message = toast("Deleted", { duration: 0, action: { label: "Undo", onClick } });
    message.querySelector("cuttle-button")?.click();
    await rendered(message.querySelector("cuttle-button") as Element);
    message.querySelector("cuttle-button")?.click();
    await vi.waitFor(() => expect(message.isConnected).toBe(false), { timeout: 2000 });
    expect(onClick).toHaveBeenCalled();
  });
});

const takesSpace = (message: Element): Promise<void> =>
  vi.waitFor(() => expect(message.getBoundingClientRect().height).toBeGreaterThan(0));

describe("a toast while a dialog is open", () => {
  const DIALOG = `<cuttle-dialog><span slot="title">Title</span></cuttle-dialog>`;
  const open = async (): Promise<CuttleDialog> => {
    const dialog = await mount<CuttleDialog>(DIALOG);
    dialog.show();
    await rendered(dialog);
    return dialog;
  };

  it("can be used, and does not close the dialog", async () => {
    const dialog = await open();
    const message = toast("Saved", { duration: 0 });
    await rendered(message);
    await takesSpace(message.querySelector("cuttle-button") ?? inside(message, '[part="base"]'));
    await userEvent.click(inside(message, '[part="close"]'));
    // Away from the corner, where the mouse would stop the time of the next toasts.
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
    await vi.waitFor(() => expect(message.isConnected).toBe(false), { timeout: 2000 });
    expect(dialog.open).toBe(true);
  });

  it.each([
    ["closes", (dialog: CuttleDialog) => dialog.close()],
    ["is removed", (dialog: CuttleDialog) => dialog.remove()],
  ])("stays when the dialog %s, and still leaves after its time", async (_, end) => {
    const dialog = await open();
    const message = toast("Saved", { duration: 1000 });
    await rendered(message);
    end(dialog);
    await vi.waitFor(() => expect(message.closest("cuttle-dialog")).toBe(null));
    await takesSpace(inside(message, '[part="base"]'));
    await vi.waitFor(() => expect(message.isConnected).toBe(false), { timeout: 3000 });
  });

  it.each([
    ["an alert", "<cuttle-alert closable>Saved</cuttle-alert>"],
    ["a toast", "<cuttle-toast closable duration='0'>Saved</cuttle-toast>"],
  ])("does not seem to close when %s in it does", async (_, content) => {
    const dialog = await open();
    const closed = vi.fn();
    dialog.addEventListener("cuttle-close", closed);
    dialog.insertAdjacentHTML("beforeend", content);
    const message = dialog.lastElementChild as HTMLElement;
    await rendered(message);
    const own = vi.fn();
    message.addEventListener("cuttle-close", own);
    inside(message, '[part="close"]').click();
    expect(own).toHaveBeenCalledOnce();
    expect(closed).not.toHaveBeenCalled();
  });

  it("is on the page when the dialog is already closing", async () => {
    const dialog = await open();
    dialog.close();
    expect(toast("Saved").closest("cuttle-dialog")).toBe(null);
  });
});

describe("progress", () => {
  it.each(["bar", "circle"])("shows how far a %s is, or that it is not known", async (shape) => {
    const progress = await mount<CuttleProgress>(
      `<cuttle-progress shape="${shape}" value="30" max="60" label="Upload"></cuttle-progress>`,
    );
    const base = inside(progress, '[part="base"]');
    expect(base.hasAttribute("data-endless")).toBe(false);
    if (shape === "bar") expect(inside(progress, '[part="indicator"]').style.width).toBe("50%");
    progress.value = undefined;
    await rendered(progress);
    expect(base.hasAttribute("data-endless")).toBe(true);
  });
});

describe("tabs", () => {
  const TABS = `<cuttle-tabs>
    <cuttle-tab value="a">A</cuttle-tab><cuttle-tab value="b" disabled>B</cuttle-tab>
    <cuttle-tab value="c">C</cuttle-tab>
    <cuttle-tab-panel value="a">First</cuttle-tab-panel><cuttle-tab-panel value="b">Second</cuttle-tab-panel>
    <cuttle-tab-panel value="c">Third</cuttle-tab-panel></cuttle-tabs>`;

  it("shows the panel of the chosen tab, by mouse and keyboard", async () => {
    const tabs = await mount<CuttleTabs>(TABS);
    const changed = vi.fn();
    tabs.addEventListener("change", () => changed(tabs.value));
    const [first, , third] = tabs.querySelectorAll("cuttle-tab");
    await vi.waitFor(() => expect(shown()).toEqual(["First"]));
    await userEvent.click(third as Element);
    expect(shown()).toEqual(["Third"]);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(first);
    expect(shown()).toEqual(["First"]);
    await userEvent.keyboard("{ArrowLeft}");
    expect(changed.mock.calls).toEqual([["c"], ["a"], ["c"]]);
    tabs.value = "a";
    await rendered(tabs);
    expect(shown()).toEqual(["First"]);
  });

  it("has an indicator under the chosen tab", async () => {
    const tabs = await mount<CuttleTabs>(TABS);
    const list = inside(tabs, '[part="list"]');
    const width = (): string => list.style.getPropertyValue("--_width");
    await vi.waitFor(() => expect(Number.parseFloat(width())).toBeGreaterThan(80));
  });
});

it("shows only the parts of a card that are used", async () => {
  const card = await mount<CuttleCard>(
    '<cuttle-card><b slot="title">Title</b><p>Content</p></cuttle-card>',
  );
  const visible = (part: string): boolean => inside(card, `[part="${part}"]`).checkVisibility();
  await vi.waitFor(() => expect(visible("title")).toBe(true));
  expect([visible("content"), visible("actions"), visible("media")]).toEqual([true, false, false]);
});
