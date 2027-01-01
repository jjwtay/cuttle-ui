/** Pictures beside each other: what moves them, and what a screen reader gets. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/carousel.js";
import type { CuttleCarousel } from "../src/carousel.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { dragMouse } from "./drags.js";
import { inside, mount, rendered } from "./helpers.js";

const NAMES = ["Reine", "Senja", "Geiranger", "Svolvær", "Ålesund"];
const carousel = (more = "", width = "100%"): string =>
  `<cuttle-carousel label="Places" style="width: 320px" ${more}>${NAMES.map(
    (name) =>
      `<cuttle-carousel-item label="${name}" style="width: ${width}"><div style="height: 100px">${name}</div></cuttle-carousel-item>`,
  ).join("")}</cuttle-carousel>`;
const track = (host: Element): HTMLElement => inside(host, '[part="track"]');
const dots = (host: Element): readonly HTMLElement[] => [
  ...(host.shadowRoot?.querySelectorAll<HTMLElement>('[part~="dot"]') ?? []),
];
const currentDot = (host: Element): number =>
  dots(host).findIndex((dot) => dot.ariaCurrent === "true");
const itemLeft = (host: Element, index: number): number =>
  Math.round(
    (host.children[index]?.getBoundingClientRect().left ?? 0) - host.getBoundingClientRect().left,
  );
const at = (host: CuttleCarousel, index: number): Promise<void> =>
  vi.waitFor(() => expect([host.index, itemLeft(host, index)]).toEqual([index, 0]), {
    timeout: 5000,
  });
const button = (name: string): HTMLElement =>
  page.getByRole("button", { name, exact: true }).element() as HTMLElement;
const changes = (host: CuttleCarousel): ReturnType<typeof vi.fn> => {
  const heard = vi.fn();
  host.addEventListener("change", () => heard(host.index));
  return heard;
};

beforeEach(async () => {
  await page.viewport(400, 600);
  setStyleTheme(material2);
  document.body.style.margin = "0";
});
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute("dir");
});

describe("going through it", () => {
  it("works with the arrows, which stop at both ends", async () => {
    const host = await mount<CuttleCarousel>(carousel());
    const heard = changes(host);
    await vi.waitFor(() => expect(button("Next")).toBeTruthy());
    expect(host.shadowRoot?.querySelector<HTMLButtonElement>('[part~="previous"]')?.disabled).toBe(
      true,
    );
    await userEvent.click(button("Next"));
    await at(host, 1);
    await vi.waitFor(() => expect(heard.mock.calls).toEqual([[1]]));
    await userEvent.click(button("Previous"));
    await at(host, 0);
  });

  it("works with the dots, which have the names of what they show", async () => {
    const host = await mount<CuttleCarousel>(carousel());
    await vi.waitFor(() => expect(dots(host)).toHaveLength(5));
    await userEvent.click(button("Svolvær"));
    await at(host, 3);
    expect(currentDot(host)).toBe(3);
  });

  it("works with the arrow keys", async () => {
    const host = await mount<CuttleCarousel>(carousel());
    track(host).focus();
    await userEvent.keyboard("{ArrowRight}");
    await at(host, 1);
    await userEvent.keyboard("{End}");
    await at(host, 4);
    await userEvent.keyboard("{Home}");
    await at(host, 0);
  });

  it("still gets there when its height changes on the way", async () => {
    const host = await mount<CuttleCarousel>(carousel());
    await vi.waitFor(() => expect(dots(host)).toHaveLength(5));
    host.next();
    const picture = host.querySelector("div") as HTMLElement;
    for (let height = 101; height < 111; height++) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      picture.style.height = `${height}px`;
    }
    await at(host, 1);
  });

  it("works with a mouse that drags it", async () => {
    const host = await mount<CuttleCarousel>(carousel());
    await dragMouse(host.children[0] as Element, { x: -200 });
    await at(host, 1);
  });

  it("follows scrolling, as a finger does it", async () => {
    const host = await mount<CuttleCarousel>(carousel());
    const heard = changes(host);
    track(host).scrollTo({ left: 640, behavior: "instant" });
    await at(host, 2);
    await vi.waitFor(() => expect(heard.mock.calls).toEqual([[2]]));
  });

  it("goes where the page says, without telling the page", async () => {
    const host = await mount<CuttleCarousel>(carousel(`index="2"`));
    const heard = changes(host);
    await at(host, 2);
    host.index = 4;
    await at(host, 4);
    await new Promise((done) => setTimeout(done, 250));
    expect(heard).not.toHaveBeenCalled();
  });

  it("is mirrored where a language starts at the right", async () => {
    document.documentElement.dir = "rtl";
    const host = await mount<CuttleCarousel>(carousel());
    await userEvent.click(button("Next"));
    await at(host, 1);
    track(host).focus();
    await userEvent.keyboard("{ArrowRight}");
    await at(host, 0);
  });
});

describe("several beside each other", () => {
  it("are as wide as the page says, and have a dot for each place to stop", async () => {
    const host = await mount<CuttleCarousel>(carousel("several", "120px"));
    expect(host.children[0]?.getBoundingClientRect().width).toBe(120);
    await vi.waitFor(() => expect(dots(host).length).toBeGreaterThan(1));
    const { length } = dots(host);
    expect(length).toBeLessThan(5);
    dots(host).at(-1)?.click();
    await vi.waitFor(() => expect(currentDot(host)).toBe(length - 1));
    await vi.waitFor(() =>
      expect(host.shadowRoot?.querySelector<HTMLButtonElement>('[part~="next"]')?.disabled).toBe(
        true,
      ),
    );
  });

  it("need no arrows and dots when all of them fit", async () => {
    const host = await mount<CuttleCarousel>(carousel("several", "30px"));
    await vi.waitFor(() => expect(dots(host)).toHaveLength(0));
    expect(inside(host, '[part="base"]').hasAttribute("data-still")).toBe(true);
  });

  it("come and go without an error of the browser when a page watches its own size", async () => {
    const html = `<div>${carousel("several", "100px")}</div>`;
    const host = await mount<CuttleCarousel>(html, "cuttle-carousel");
    await vi.waitFor(() => expect(dots(host).length).toBeGreaterThan(1));
    const heard = vi.fn();
    const listen = (event: ErrorEvent): void => {
      event.preventDefault();
      event.stopImmediatePropagation();
      heard(event.message);
    };
    window.addEventListener("error", listen, { capture: true });
    const sizes = new ResizeObserver(() => undefined);
    sizes.observe(host.parentElement ?? host);
    host.style.width = "800px";
    await vi.waitFor(() => expect(dots(host)).toHaveLength(0));
    await new Promise((resolve) => setTimeout(resolve, 100));
    sizes.disconnect();
    window.removeEventListener("error", listen, { capture: true });
    expect(heard.mock.calls).toEqual([]);
  });
});

describe("for a screen reader", () => {
  it("is a group with a name, and a list of what is in it", async () => {
    const host = await mount<CuttleCarousel>(carousel());
    await expect.element(page.getByRole("group", { name: "Places" })).toBeInTheDocument();
    expect(track(host).role).toBe("list");
    const roles = [...host.children].map(
      (one) => (Reflect.get(one, "internals") as ElementInternals).role,
    );
    expect(new Set(roles)).toEqual(new Set(["listitem"]));
  });

  it("follows what the page adds and takes away", async () => {
    const host = await mount<CuttleCarousel>(carousel());
    host.lastElementChild?.remove();
    await vi.waitFor(() => expect(dots(host)).toHaveLength(4));
    await rendered(host);
  });
});
