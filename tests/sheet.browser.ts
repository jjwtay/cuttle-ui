/** A sheet that stops at several heights, beside a page that stays usable. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/sheet.js";
import type { CuttleSheet } from "../src/sheet.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { dragMouse, flick, swipe } from "./drags.js";
import { inside, mount, rendered } from "./helpers.js";

const sheet = (more = "", content = `<div class="tall" style="height: 2000px">Places</div>`) =>
  `<cuttle-sheet open ${more}><span slot="title">Near you</span>${content}</cuttle-sheet>`;
const part = (host: Element, name: string): HTMLElement => inside(host, `[part="${name}"]`);
const settled = async (host: Element): Promise<void> => {
  await rendered(host);
  await Promise.all(
    part(host, "base")
      .getAnimations({ subtree: true })
      .map((one) => one.finished.catch(() => undefined)),
  );
};
/** How much of the window it takes, in percent. */
const partOf = async (host: Element): Promise<number> => {
  await settled(host);
  return Math.round((part(host, "base").getBoundingClientRect().height / innerHeight) * 100);
};
const title = (host: Element): HTMLElement => part(host, "header");
const changes = (host: Element): ReturnType<typeof vi.fn> => {
  const heard = vi.fn();
  host.addEventListener("change", () => heard((host as CuttleSheet).height));
  return heard;
};
const percent = (share: number): number => (innerHeight * share) / 100;

beforeEach(async () => {
  await page.viewport(400, 600);
  await vi.waitFor(() => expect(innerHeight).toBe(600));
  setStyleTheme(material2);
  document.body.style.margin = "0";
});
afterEach(() => document.body.replaceChildren());

describe("its heights", () => {
  it("starts halfway, or where the page says", async () => {
    const host = await mount<CuttleSheet>(sheet());
    expect([host.height, await partOf(host)]).toEqual(["50", 50]);
    host.height = "20";
    expect(await partOf(host)).toBe(20);
    host.stops = "120px 80";
    host.height = "120px";
    await settled(host);
    expect(part(host, "base").getBoundingClientRect().height).toBe(120);
    // What is not one of them becomes the nearest.
    host.height = "70";
    expect(await partOf(host)).toBe(80);
    expect(host.height).toBe("80");
  });

  it("follows a finger, and stops at the nearest", async () => {
    const host = await mount<CuttleSheet>(sheet());
    const heard = changes(host);
    await swipe(title(host), { y: -percent(10), letGo: false });
    expect(part(host, "base").getBoundingClientRect().height).toBeCloseTo(percent(60), 0);
    title(host).dispatchEvent(
      Object.assign(new Event("touchend", { bubbles: true, composed: true }), { touches: [] }),
    );
    expect(await partOf(host)).toBe(50);
    expect(heard).not.toHaveBeenCalled();
    await swipe(title(host), { y: -percent(30) });
    expect(await partOf(host)).toBe(95);
    await swipe(title(host), { y: percent(70) });
    expect(await partOf(host)).toBe(20);
    expect(heard.mock.calls).toEqual([["95"], ["20"]]);
  });

  it("goes further after a quick movement", async () => {
    const host = await mount<CuttleSheet>(sheet());
    await flick(title(host), { y: -percent(12) });
    expect(host.height).toBe("95");
  });

  it("moves with a finger in its content too, until it is at its highest", async () => {
    const host = await mount<CuttleSheet>(sheet());
    const content = part(host, "content");
    expect(await swipe(content, { y: -percent(30) })).toEqual({ scrolls: false });
    expect(await partOf(host)).toBe(95);
    expect(await swipe(content, { y: -100 })).toEqual({ scrolls: true });
    content.scrollTop = 50;
    expect(await swipe(content, { y: 100 })).toEqual({ scrolls: true });
    content.scrollTop = 0;
    expect(await swipe(content, { y: percent(40) })).toEqual({ scrolls: false });
    expect(await partOf(host)).toBe(50);
  });

  it("moves with a mouse on its top, which still selects text in the content", async () => {
    const host = await mount<CuttleSheet>(sheet());
    await dragMouse(host.querySelector(".tall") as Element, { y: -percent(30) });
    expect(host.height).toBe("50");
    await dragMouse(title(host), { y: -percent(30) });
    expect(host.height).toBe("95");
  });
});

describe("without dragging", () => {
  it("goes one higher with a press on the handle, and from the highest to the lowest", async () => {
    const host = await mount<CuttleSheet>(sheet());
    const heard = changes(host);
    const handle = page.getByRole("button", { name: "Height" });
    await userEvent.click(handle);
    await userEvent.click(handle);
    await userEvent.click(handle);
    expect(heard.mock.calls).toEqual([["95"], ["20"], ["50"]]);
  });

  it("works with the arrow keys, and says how high it is", async () => {
    const host = await mount<CuttleSheet>(sheet());
    part(host, "handle").focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(host.height).toBe("95");
    await userEvent.keyboard("{ArrowUp}");
    expect(host.height).toBe("95");
    await userEvent.keyboard("{Home}");
    expect(host.height).toBe("20");
    await rendered(host);
    await expect
      .element(page.getByRole("button", { name: "Height" }))
      .toHaveAccessibleDescription("1 / 3");
    await userEvent.keyboard("{End}{ArrowDown}");
    expect(host.height).toBe("50");
  });

  it("gets higher when the focus goes to what is hardly in view", async () => {
    const host = await mount<CuttleSheet>(sheet(`height="20"`, `<button>Reine</button>`));
    host.querySelector("button")?.focus();
    expect(host.height).toBe("50");
  });
});

describe("closing", () => {
  it("is only possible when the page allows it", async () => {
    const host = await mount<CuttleSheet>(sheet(`height="20"`));
    await swipe(title(host), { y: percent(20) });
    part(host, "handle").focus();
    await userEvent.keyboard("{Escape}");
    expect([host.open, await partOf(host)]).toEqual([true, 20]);
  });

  it("happens by dragging it down, with the cross and with Escape, unless the page stops it", async () => {
    const host = await mount<CuttleSheet>(sheet(`height="20" closable`));
    const reasons: string[] = [];
    const stop = (event: Event): void => {
      reasons.push((event as CustomEvent<{ reason: string }>).detail.reason);
      event.preventDefault();
    };
    host.addEventListener("cuttle-close", stop);
    await swipe(title(host), { y: percent(18) });
    part(host, "handle").focus();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    expect(reasons).toEqual(["drag", "escape", "button"]);
    expect([host.open, await partOf(host)]).toEqual([true, 20]);
    host.removeEventListener("cuttle-close", stop);
    const gone = vi.fn();
    host.addEventListener("cuttle-closed", gone);
    await swipe(title(host), { y: percent(18) });
    expect(host.open).toBe(false);
    await vi.waitFor(() => expect(gone).toHaveBeenCalledOnce());
    expect(part(host, "base").checkVisibility()).toBe(false);
  });

  it("says when it opens", async () => {
    const host = await mount<CuttleSheet>(sheet().replace("open", ""));
    expect(part(host, "base").checkVisibility()).toBe(false);
    const heard = vi.fn();
    host.addEventListener("cuttle-open", heard);
    host.show();
    await rendered(host);
    expect(heard).toHaveBeenCalledOnce();
    expect(part(host, "base").checkVisibility()).toBe(true);
  });
});

describe("the page beside it", () => {
  it("stays usable", async () => {
    const pressed = vi.fn();
    await mount(`<div><button style="width: 100px; height: 40px">Map</button>${sheet()}</div>`);
    document.querySelector("div > button")?.addEventListener("click", pressed);
    await userEvent.click(page.getByRole("button", { name: "Map" }));
    expect(pressed).toHaveBeenCalledOnce();
  });

  it("can keep it in a part of itself", async () => {
    await mount(
      `<div style="position: relative; height: 300px">${sheet(`style="position: absolute"`)}</div>`,
    );
    const host = document.querySelector("cuttle-sheet") as CuttleSheet;
    await settled(host);
    const { bottom, height } = part(host, "base").getBoundingClientRect();
    expect([bottom, height]).toEqual([300, 150]);
  });

  it("is a region with its title as the name", async () => {
    await mount(sheet());
    await expect.element(page.getByRole("region", { name: "Near you" })).toBeVisible();
    await expect.element(page.getByRole("heading", { name: "Near you" })).toBeVisible();
  });
});
