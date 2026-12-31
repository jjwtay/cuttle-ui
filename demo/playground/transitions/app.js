/** Two pages of a small app, and how one becomes the other. The guide explains `change-page.js`. */
import "cuttle-ui/app-bar.js";
import "cuttle-ui/button.js";
import { setStyleTheme } from "cuttle-ui/theme.js";
import "cuttle-ui/toggle-group.js";

import { THEMES } from "../themes.js";
import { changePage } from "./change-page.js";

const PLACES = [
  ["reine", "Reine"],
  ["senja", "Senja"],
  ["geiranger", "Geiranger"],
  ["svolvaer", "Svolvær"],
  ["alesund", "Ålesund"],
];
const address = new URLSearchParams(location.search);
const OURS = THEMES.filter(({ module }) => module.startsWith("cuttle-ui/"));
const theme = OURS.find(({ name }) => name === address.get("theme")) ?? OURS[0];
const { [theme.export]: style } = await import(theme.module);
setStyleTheme(style);
document.documentElement.dataset.cuttleColor = address.get("color") ?? "light";

const main = document.querySelector("main");
const back = document.querySelector("#back");
const title = document.querySelector("#title");
/** Which trip was opened last. */
let last = 0;

const picture = ([file], className) => {
  const image = document.createElement("img");
  image.src = `../pictures/${file}.svg`;
  image.alt = "";
  image.className = className;
  return image;
};
const showList = () => {
  title.textContent = "Trips";
  back.hidden = true;
  main.replaceChildren(
    ...PLACES.map((place, index) => {
      const trip = document.createElement("button");
      const name = document.createElement("span");
      name.textContent = place[1];
      trip.type = "button";
      trip.className = "trip";
      trip.append(picture(place, "small"), name);
      trip.addEventListener("click", () => void open(index));
      return trip;
    }),
  );
};
const showTrip = () => {
  const [, name] = PLACES[last];
  title.textContent = name;
  back.hidden = false;
  const heading = document.createElement("h2");
  heading.textContent = `A day in ${name}`;
  const text = document.createElement("p");
  text.textContent = "We take the boat in the morning, walk up to the lake, and eat by the harbor.";
  main.replaceChildren(picture(PLACES[last], "large"), heading, text);
};

/** The picture that both pages have. */
const shared = () => main.querySelector(".large") ?? main.querySelectorAll(".small")[last];
const mark = (name) => {
  shared().style.viewTransitionName = name;
};
const go = async (show, way) => {
  const motion = document.querySelector("#motion").value || "slide";
  if (motion === "grow") mark("picture");
  await changePage(
    () => {
      show();
      if (motion === "grow") mark("picture");
    },
    { motion, way },
  );
  mark("");
};
/** How far the list was scrolled. */
let scrolled = 0;
const open = async (index) => {
  last = index;
  scrolled = scrollY;
  await go(() => {
    showTrip();
    scrollTo(0, 0);
  }, "forward");
  back.focus({ preventScroll: true });
};
back.addEventListener("click", async () => {
  await go(() => {
    showList();
    scrollTo(0, scrolled);
  }, "back");
  main.children[last].focus({ preventScroll: true });
});
showList();
