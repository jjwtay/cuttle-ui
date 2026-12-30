/** Gives the small app the theme from its address, and the edges of the phone around it. */
import { setStyleTheme } from "cuttle-ui/theme.js";

const query = new URLSearchParams(location.search);
const THEMES = {
  ios: async () => (await import("cuttle-ui/themes/ios.js")).ios,
  "material-3": async () => (await import("cuttle-ui/themes/material-3.js")).material3,
};
for (const edge of ["top", "bottom"])
  if (query.has(edge))
    document.documentElement.style.setProperty(
      `--cuttle-safe-${edge}`,
      `${Number(query.get(edge))}px`,
    );

setStyleTheme(await (THEMES[query.get("theme")] ?? THEMES.ios)());
const NAMES = ["app-bar", "button", "card", "dialog", "list", "menu", "select", "switch"];
await Promise.all([...NAMES, "text-field"].map((name) => import(`cuttle-ui/${name}.js`)));

const dialog = document.querySelector("cuttle-dialog");
for (const id of ["cancel", "delete"])
  document.querySelector(`#${id}`).addEventListener("click", () => dialog.show());
for (const button of document.querySelectorAll("[data-close]"))
  button.addEventListener("click", () => dialog.close());
