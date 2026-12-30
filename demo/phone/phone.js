/** Draws the phones around the example app, and switches their colors. */
import { setStyleTheme } from "cuttle-ui/theme.js";
import { shadcn } from "cuttle-ui/themes/shadcn.js";

/** How far an app has to stay away from the edges, as each phone says it. */
const PHONES = [
  { kind: "iphone", label: "iPhone: the new theme for iOS", theme: "ios", top: 59, bottom: 34 },
  { kind: "android", label: "Android: Material 3", theme: "material-3", top: 40, bottom: 24 },
];
const make = (tag, className) => Object.assign(document.createElement(tag), { className });

setStyleTheme(shadcn);
await import("cuttle-ui/toggle-group.js");

const phones = PHONES.map(({ kind, label, theme, top, bottom }) => {
  const phone = make("div", "phone");
  phone.dataset.kind = kind;
  const app = make("iframe", "");
  app.title = label;
  app.src = `./app.html?${new URLSearchParams({ theme, top, bottom })}`;
  const system = make("div", "system");
  system.ariaHidden = "true";
  const clock = make("span", "clock");
  clock.textContent = "9:41";
  system.append(clock, ...["camera", "battery", "line"].map((name) => make("span", name)));
  phone.append(app, system);
  const caption = make("figcaption", "");
  caption.textContent = label;
  const figure = make("figure", "");
  figure.append(caption, phone);
  document.querySelector("main").append(figure);
  return { phone, app };
});

const show = (color) => {
  document.documentElement.dataset.cuttleColor = color;
  for (const { phone, app } of phones) {
    phone.dataset.color = color;
    app.contentDocument.documentElement.dataset.cuttleColor = color;
  }
  history.replaceState(null, "", `?color=${color}`);
};
const group = document.querySelector("#color");
group.value = new URLSearchParams(location.search).get("color") === "dark" ? "dark" : "light";
group.addEventListener("change", () => show(group.value || "light"));
for (const { app } of phones) app.addEventListener("load", () => show(group.value));
show(group.value);
