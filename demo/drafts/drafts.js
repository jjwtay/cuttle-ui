/**
 * Drafts of charts, to look at before they are built. Each one goes away when its component
 * exists. `?item=meter` shows one of them, and `theme` and `color` are in the address too.
 */
import { setStyleTheme } from "cuttle-ui/theme.js";

const THEMES = {
  "material-2": async () => (await import("cuttle-ui/themes/material-2.js")).material2,
  "material-3": async () => (await import("cuttle-ui/themes/material-3.js")).material3,
  bootstrap: async () => (await import("cuttle-ui/themes/bootstrap.js")).bootstrap,
  shadcn: async () => (await import("cuttle-ui/themes/shadcn.js")).shadcn,
  fluent: async () => (await import("cuttle-ui/themes/fluent.js")).fluent,
  ios: async () => (await import("cuttle-ui/themes/ios.js")).ios,
};
const COLORS = ["light", "dark", "vibrant"];
const ITEMS = ["sparkline", "meter", "chart", "donut", "colors"];
const COMPONENTS = "card data-grid player select slider table toggle-group";

const query = new URLSearchParams(location.search);
const root = document.documentElement;
const item = ITEMS.includes(query.get("item")) ? query.get("item") : ITEMS[0];
const links = document.querySelectorAll("nav a");

const show = async (theme, color) => {
  setStyleTheme(await THEMES[theme]());
  root.dataset.theme = theme;
  root.dataset.cuttleColor = color;
  for (const [name, value] of Object.entries({ item, theme, color })) query.set(name, value);
  history.replaceState(null, "", `?${query}`);
  // The next item keeps the theme.
  for (const [at, link] of links.entries()) {
    link.href = `?${new URLSearchParams({ item: ITEMS[at], theme, color })}`;
    if (ITEMS[at] === item) link.setAttribute("aria-current", "page");
  }
  dispatchEvent(new Event("draft-theme"));
};
const first = Object.hasOwn(THEMES, query.get("theme") ?? "") ? query.get("theme") : "fluent";
await show(first, COLORS.includes(query.get("color")) ? query.get("color") : "light");
await Promise.all(COMPONENTS.split(" ").map((name) => import(`cuttle-ui/${name}.js`)));

const theme = document.querySelector("#theme");
const color = document.querySelector("#color");
theme.value = root.dataset.theme;
color.value = root.dataset.cuttleColor;
for (const control of [theme, color])
  control.addEventListener("change", () => {
    // One color theme is always chosen.
    if (!color.value) color.value = root.dataset.cuttleColor;
    void show(theme.value, color.value);
  });

const section = document.getElementById(item);
section.hidden = false;
const { draw } = await import(`./${item}.js`);
draw(section.querySelector(".stage"), section.querySelector(".options"));
root.dataset.ready = "";
