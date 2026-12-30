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

const theme = query.get("theme") in THEMES ? query.get("theme") : "ios";
document.documentElement.dataset.theme = theme;
setStyleTheme(await THEMES[theme]());
const NAMES =
  "app-bar badge button calendar card checkbox dialog list menu progress select slider switch tabs text-field toast";
await Promise.all(NAMES.split(" ").map((name) => import(`cuttle-ui/${name}.js`)));

const dialog = document.querySelector("cuttle-dialog");
for (const id of ["cancel", "delete"])
  document.querySelector(`#${id}`).addEventListener("click", () => dialog.show());
for (const button of document.querySelectorAll("[data-close]"))
  button.addEventListener("click", () => dialog.close());

const { toast } = await import("cuttle-ui/toast.js");
document.querySelector("#book").addEventListener("click", () =>
  toast("The boat leaves at 10:15.", {
    title: "Booked for June 14",
    intent: "success",
    action: { label: "Undo", onClick: () => {} },
  }),
);

// The draft of the bar with tabs. Each page keeps how far it was scrolled.
const tabs = Array.from(document.querySelectorAll(".tab-bar button"));
const pages = document.querySelectorAll("main");
const scrolled = new Map();
const title = document.querySelector("cuttle-app-bar [slot=title]");
const go = (to) => {
  const from = document.querySelector("main:not([hidden])").dataset.page;
  // Pressing the current tab goes to the top, as on an iPhone.
  if (from === to) return scrollTo({ top: 0, behavior: "smooth" });
  scrolled.set(from, scrollY);
  for (const page of pages) page.hidden = page.dataset.page !== to;
  for (const [index, tab] of tabs.entries()) {
    if (tab.dataset.to !== to) tab.removeAttribute("aria-current");
    else {
      tab.setAttribute("aria-current", "page");
      tab.parentElement.style.setProperty("--current", index);
    }
  }
  const first = to === "trips";
  title.textContent = first ? "Trip" : "";
  title.previousElementSibling.hidden = !first;
  scrollTo({ top: scrolled.get(to) ?? 0 });
};
for (const tab of tabs) tab.addEventListener("click", () => go(tab.dataset.to));
