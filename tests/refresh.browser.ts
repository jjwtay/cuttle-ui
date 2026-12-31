/** A list that loads again when a finger pulls it down from its top. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/refresh.js";
import "../src/sheet.js";
import type { CuttleRefresh } from "../src/refresh.js";
import type { CuttleSheet } from "../src/sheet.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { dragMouse, letGo, swipe } from "./drags.js";
import { inside, mount, rendered } from "./helpers.js";

const list = (more = ""): string =>
  `<cuttle-refresh ${more}><p style="height: 60px; margin: 0">News</p></cuttle-refresh>`;
const text = (host: Element): HTMLElement => host.querySelector("p") as HTMLElement;
const base = (host: Element): HTMLElement => inside(host, '[part="base"]');
const asked = (host: Element): ReturnType<typeof vi.fn> => {
  const heard = vi.fn();
  host.addEventListener("cuttle-refresh", heard);
  return heard;
};

beforeEach(() => {
  setStyleTheme(material2);
  document.body.style.margin = "0";
});
afterEach(() => {
  document.body.replaceChildren();
  scrollTo(0, 0);
});

describe("pulling down", () => {
  it("asks the page to load again, and waits for it", async () => {
    const host = await mount<CuttleRefresh>(list());
    const heard = asked(host);
    expect(await swipe(text(host), { y: 200, letGo: false })).toEqual({ scrolls: false });
    expect(base(host).hasAttribute("data-far")).toBe(true);
    expect(heard).not.toHaveBeenCalled();
    letGo(text(host));
    expect(heard).toHaveBeenCalledOnce();
    expect(host.loading).toBe(true);
    await rendered(host);
    expect(inside(host, '[role="status"]').textContent.trim()).toBe("Loading");
    // Pulling again does not ask twice.
    await swipe(text(host), { y: 200 });
    expect(heard).toHaveBeenCalledOnce();
    host.loading = false;
    await rendered(host);
    expect(inside(host, '[role="status"]').textContent.trim()).toBe("Updated");
    expect(base(host).hasAttribute("data-pulled")).toBe(false);
  });

  it("does nothing when it was only a little", async () => {
    const host = await mount<CuttleRefresh>(list());
    const heard = asked(host);
    await swipe(text(host), { y: 40 });
    expect(heard).not.toHaveBeenCalled();
    expect(base(host).hasAttribute("data-pulled")).toBe(false);
  });

  it("moves alone when it is in a sheet, which goes the same way", async () => {
    const sheet = await mount<CuttleSheet>(
      `<cuttle-sheet open stops="50 95" height="95">${list("mouse")}</cuttle-sheet>`,
    );
    const host = sheet.querySelector("cuttle-refresh") as CuttleRefresh;
    await rendered(host);
    const heard = asked(host);
    const height = (): number => Math.round(inside(sheet, '[part="base"]').offsetHeight);
    const before = height();
    await swipe(text(host), { y: 200, letGo: false });
    expect(height()).toBe(before);
    letGo(text(host));
    expect(heard).toHaveBeenCalledOnce();
    host.loading = false;
    await rendered(host);
    await dragMouse(text(host), { y: 200 });
    expect(heard).toHaveBeenCalledTimes(2);
    expect(sheet.height).toBe("95");
    // Up is not for the list, so then it is for the sheet again.
    sheet.height = "50";
    await rendered(sheet);
    await swipe(text(host), { y: -200 });
    expect(sheet.height).toBe("95");
  });

  it("leaves scrolling to the browser", async () => {
    const host = await mount<CuttleRefresh>(list());
    const heard = asked(host);
    expect(await swipe(text(host), { y: -200 })).toEqual({ scrolls: true });
    expect(await swipe(text(host), { x: 200, y: 20 })).toEqual({ scrolls: true });
    await mount(
      `<div id="box" style="height: 200px; overflow: auto">${list()}<div style="height: 900px"></div></div>`,
    );
    const inner = document.querySelector("cuttle-refresh") as CuttleRefresh;
    (document.querySelector("#box") as HTMLElement).scrollTop = 10;
    expect(await swipe(text(inner), { y: 200 })).toEqual({ scrolls: true });
    (document.querySelector("#box") as HTMLElement).scrollTop = 0;
    expect(await swipe(text(inner), { y: 200 })).toEqual({ scrolls: false });
    expect(heard).not.toHaveBeenCalled();
  });

  it("waits until what scrolls in it is at its top too", async () => {
    const host = await mount<CuttleRefresh>(
      `<cuttle-refresh><div style="height: 100px; overflow: auto"><p style="height: 900px; margin: 0">News</p></div></cuttle-refresh>`,
    );
    const box = host.querySelector("div") as HTMLElement;
    box.scrollTop = 10;
    expect(await swipe(box, { y: 200 })).toEqual({ scrolls: true });
  });

  it("does nothing while it is disabled", async () => {
    const host = await mount<CuttleRefresh>(list("disabled"));
    expect(await swipe(text(host), { y: 200 })).toEqual({ scrolls: true });
  });

  it("is for a mouse only when the page wants it", async () => {
    const host = await mount<CuttleRefresh>(list());
    const heard = asked(host);
    await dragMouse(text(host), { y: 200 });
    expect(heard).not.toHaveBeenCalled();
    host.mouse = true;
    await dragMouse(text(host), { y: 200 });
    expect(heard).toHaveBeenCalledOnce();
  });
});

describe("without a finger", () => {
  it("has a button for the keyboard, that only shows when it has the focus", async () => {
    const host = await mount<CuttleRefresh>(list(`label="Load the news again"`));
    const heard = asked(host);
    const button = inside(host, '[part="button"]');
    const { width } = button.getBoundingClientRect();
    expect(width).toBeLessThan(2);
    await userEvent.tab();
    expect(host.shadowRoot?.activeElement).toBe(button);
    expect(button.getBoundingClientRect().width).toBeGreaterThan(24);
    await userEvent.keyboard("{Enter}");
    expect(heard).toHaveBeenCalledOnce();
    await expect
      .element(page.getByRole("button", { name: "Load the news again" }))
      .toHaveAttribute("aria-disabled", "true");
  });

  it("can be asked by a button of the page", async () => {
    const host = await mount<CuttleRefresh>(list());
    const heard = asked(host);
    host.refresh();
    host.refresh();
    expect(heard).toHaveBeenCalledOnce();
    expect(host.loading).toBe(true);
  });

  it("shows that the page loads by itself, without asking it", async () => {
    const host = await mount<CuttleRefresh>(list());
    const heard = asked(host);
    host.loading = true;
    await rendered(host);
    expect(base(host).hasAttribute("data-loading")).toBe(true);
    expect(host.matches(":state(loading)")).toBe(true);
    expect(heard).not.toHaveBeenCalled();
  });
});
