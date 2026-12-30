/**
 * Drafts of widgets that do not exist yet, to look at before they are built. Each one goes away
 * when its component exists. `?only=ribbon` shows one of them by itself.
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
const query = new URLSearchParams(location.search);
const root = document.documentElement;

const show = async (theme, color) => {
  setStyleTheme(await THEMES[theme]());
  root.dataset.theme = theme;
  root.dataset.cuttleColor = color;
  query.set("theme", theme);
  query.set("color", color);
  history.replaceState(null, "", `?${query}${location.hash}`);
  dispatchEvent(new Event("draft-theme"));
};
const first = query.get("theme") in THEMES ? query.get("theme") : "fluent";
await show(first, query.get("color") === "dark" ? "dark" : "light");

const NAMES =
  "app-bar avatar button button-group calendar checkbox divider list menu popover select slider switch tabs text-field toggle-group tooltip";
await Promise.all(NAMES.split(" ").map((name) => import(`cuttle-ui/${name}.js`)));

const theme = document.querySelector("#theme");
const color = document.querySelector("#color");
theme.value = root.dataset.theme;
color.value = root.dataset.cuttleColor;
for (const control of [theme, color])
  control.addEventListener("change", () => void show(theme.value, color.value || "light"));

const only = query.get("only");
if (only) root.dataset.only = only;
const drafts = ["bars", "date-time", "player", "ribbon"].filter((name) => !only || name === only);
for (const section of document.querySelectorAll("section"))
  section.hidden = !drafts.includes(section.id);
await Promise.all(
  drafts.map(async (name) => {
    const { draw } = await import(`./${name}.js`);
    const section = document.getElementById(name);
    draw(section.querySelector(".stage"), section.querySelector(".options"), query);
  }),
);
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
