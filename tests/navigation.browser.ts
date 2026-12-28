import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import "../src/app-bar.js";
import "../src/breadcrumb.js";
import type { CuttleListItem } from "../src/list.js";
import "../src/list.js";
import type { CuttleNavGroup } from "../src/nav.js";
import "../src/nav.js";
import type { CuttlePagination } from "../src/pagination.js";
import "../src/pagination.js";
import "../src/table.js";
import { setStyleTheme } from "../src/theme.js";
import { bootstrap } from "../src/themes/bootstrap.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("a pagination", () => {
  it("goes to another page, and keeps the focus inside", async () => {
    const pagination = await mount<CuttlePagination>(
      '<cuttle-pagination page="9" pages="10"></cuttle-pagination>',
    );
    const pages: number[] = [];
    pagination.addEventListener("change", () => pages.push(pagination.page));
    const next = inside(pagination, '[part~="next"]');
    next.focus();
    await userEvent.keyboard("{Enter}");
    await rendered(pagination);
    expect(pages).toEqual([10]);
    // The button is disabled now, so the focus is on the current page.
    await vi.waitFor(() => expect(pagination.shadowRoot?.activeElement?.ariaLabel).toBe("Page 10"));
    inside(pagination, "[aria-current]").click();
    inside(pagination, '[aria-label="Page 1"]').click();
    expect(pages).toEqual([10, 1]);
    await rendered(pagination);
    expect(inside<HTMLButtonElement>(pagination, '[part~="previous"]').disabled).toBe(true);
  });
});

describe("a row", () => {
  it("is a link, a button, or neither", async () => {
    await mount(`<cuttle-list>
      <cuttle-list-item>Text</cuttle-list-item>
      <cuttle-list-item href="#there" selected>Link</cuttle-list-item>
      <cuttle-list-item interactive>Button</cuttle-list-item>
      <cuttle-list-item href="#there" disabled>Off</cuttle-list-item></cuttle-list>`);
    const actions = [...document.querySelectorAll("cuttle-list-item")].map((item) =>
      inside(item, '[part="action"]'),
    );
    expect(actions.map(({ localName }) => localName)).toEqual(["div", "a", "button", "button"]);
    expect(actions[1]?.getAttribute("aria-current")).toBe("true");
    expect((actions[3] as HTMLButtonElement).disabled).toBe(true);
    const clicked = vi.fn();
    const button = document.querySelectorAll<CuttleListItem>("cuttle-list-item")[2];
    button?.addEventListener("click", clicked);
    button?.focus();
    await userEvent.keyboard("{Enter}");
    expect(clicked).toHaveBeenCalledOnce();
  });
});

describe("a navigation", () => {
  it("opens and closes a group", async () => {
    const nav = await mount(`<cuttle-nav label="Main">
      <cuttle-nav-group label="Mail" collapsible>
        <cuttle-nav-item href="#in" current>Inbox</cuttle-nav-item></cuttle-nav-group>
      <cuttle-nav-group label="More"><cuttle-nav-item id="b">B</cuttle-nav-item></cuttle-nav-group>
    </cuttle-nav>`);
    const group = nav.querySelector("cuttle-nav-group") as CuttleNavGroup;
    const item = group.querySelector("cuttle-nav-item") as HTMLElement;
    expect([item.checkVisibility(), nav.querySelector("#b")?.checkVisibility()]).toEqual([
      false,
      true,
    ]);
    inside(group, "button").click();
    await rendered(group);
    expect(item.checkVisibility()).toBe(true);
    expect(inside(group, "button").getAttribute("aria-expanded")).toBe("true");
    expect(inside(item, "a").getAttribute("aria-current")).toBe("page");
  });
});

describe("a breadcrumb", () => {
  it("knows which step is this page, also when that changes", async () => {
    const trail = await mount(`<cuttle-breadcrumb>
      <cuttle-breadcrumb-item href="#a">A</cuttle-breadcrumb-item>
      <cuttle-breadcrumb-item>B</cuttle-breadcrumb-item></cuttle-breadcrumb>`);
    const current = (): (string | null)[] =>
      [...trail.children].map((item) => inside(item, '[part="base"]').getAttribute("aria-current"));
    await vi.waitFor(() => expect(current()).toEqual([null, "page"]));
    trail.lastElementChild?.remove();
    await vi.waitFor(() => expect(current()).toEqual(["page"]));
  });
});

const paddingIn = (root: ParentNode): string =>
  getComputedStyle(root.querySelector("td") as Element).paddingLeft;

describe("a table", () => {
  const HTML = `<cuttle-table><table><tr><th>A</th><td>B</td></tr></table></cuttle-table>`;

  it("looks like the theme, and follows it", async () => {
    await mount(HTML);
    expect(paddingIn(document)).toBe("16px");
    setStyleTheme(bootstrap);
    expect(paddingIn(document)).toBe("8px");
  });

  it("also works in the shadow root of another component", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = HTML;
    await vi.waitFor(() => expect(paddingIn(root)).toBe("16px"));
  });

  it("lets the page have the last word", async () => {
    await mount(`<style>td { padding: 1px }</style>${HTML}`);
    expect(paddingIn(document)).toBe("1px");
  });

  it("can be scrolled with the keyboard when it does not fit", async () => {
    const table = await mount(`<cuttle-table label="Wide" style="width: 200px">
      <table style="width: 600px"><tr><td>A</td></tr></table></cuttle-table>`);
    const scroller = inside(table, '[part="base"]');
    await vi.waitFor(() => expect(scroller.getAttribute("tabindex")).toBe("0"));
    expect(scroller.getAttribute("aria-label")).toBe("Wide");
    table.style.width = "700px";
    await vi.waitFor(() => expect(scroller.hasAttribute("tabindex")).toBe(false));
  });
});

describe("an app bar", () => {
  it("only makes room for what is in it", async () => {
    const bar = await mount('<cuttle-app-bar><b slot="title">Notes</b></cuttle-app-bar>');
    const display = (part: string): string =>
      getComputedStyle(inside(bar, `[part="${part}"]`)).display;
    await vi.waitFor(() => expect(display("title")).toBe("block"));
    expect([display("content"), display("end")]).toEqual(["none", "none"]);
  });
});
