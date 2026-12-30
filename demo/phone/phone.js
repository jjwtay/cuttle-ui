/** Draws the phones around the example app, and switches their colors. */
import { setStyleTheme } from "cuttle-ui/theme.js";
import { shadcn } from "cuttle-ui/themes/shadcn.js";

/** How far an app has to stay away from the edges, as each phone says it. */
const PHONES = [
  { kind: "iphone", label: "iPhone: iOS", theme: "ios", top: 59, bottom: 34 },
  { kind: "android", label: "Android", theme: "material-3", top: 40, bottom: 24 },
];
const make = (tag, className) => Object.assign(document.createElement(tag), { className });

setStyleTheme(shadcn);
await Promise.all([import("cuttle-ui/select.js"), import("cuttle-ui/toggle-group.js")]);

const query = new URLSearchParams(location.search);
const picker = document.querySelector("#theme");
if (query.has("theme")) picker.value = query.get("theme");
const addressOf = ({ theme, top, bottom }) =>
  `./app.html?${new URLSearchParams({ theme, top, bottom })}`;

const phones = PHONES.map(({ kind, label, theme, top, bottom }) => {
  const phone = make("div", "phone");
  phone.dataset.kind = kind;
  const app = make("iframe", "");
  app.title = label;
  app.src = addressOf({ theme: kind === "android" ? picker.value : theme, top, bottom });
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
  history.replaceState(null, "", `?${new URLSearchParams({ color, theme: picker.value })}`);
};
const group = document.querySelector("#color");
group.value = query.get("color") === "dark" ? "dark" : "light";
group.addEventListener("change", () => show(group.value || "light"));
picker.addEventListener("change", () => {
  phones[1].app.src = addressOf({ ...PHONES[1], theme: picker.value });
});
for (const { app } of phones) app.addEventListener("load", () => show(group.value));
show(group.value);
