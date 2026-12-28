/** The playground: the title bar, the menus, and the page of the chosen component. */
import "cuttle-ui/button.js";
import "cuttle-ui/checkbox.js";
import "cuttle-ui/select.js";
import { setStyleTheme } from "cuttle-ui/theme.js";

import { addressOf, readAddress } from "./address.js";
import { CATEGORIES, COMPONENTS } from "./examples.js";
import { idOf, makePage } from "./page.js";
import { reportAddress } from "./report.js";
import { THEMES } from "./themes.js";

const find = (id) => document.querySelector(`#${id}`);
const themeSelect = find("theme");
const colorSelect = find("color");
const originalBox = find("original");
const componentNav = find("components");
const sectionNav = find("sections");
const sectionSelect = find("section");
const menuButton = find("menu-button");

const themes = new Map(
  await Promise.all(
    THEMES.map(async (theme) => [theme.name, (await import(theme.module))[theme.export]]),
  ),
);
const pages = new Map();
const state = { ...readAddress() };
if (!themes.has(state.theme)) state.theme = THEMES[0].name;
if (!COMPONENTS.some(({ name }) => name === state.component)) state.component = COMPONENTS[0].name;

const options = (select, entries, value) => {
  select.replaceChildren(
    ...entries.map(([entry, label]) => {
      const option = document.createElement("cuttle-option");
      option.value = entry;
      option.textContent = label;
      return option;
    }),
  );
  select.value = value;
};
const link = (text, href) => {
  const element = document.createElement("a");
  element.textContent = text;
  element.href = href;
  return element;
};

/** The section at the top of what is visible. */
const sectionInView = (sections) => {
  const line = find("layout").getBoundingClientRect().top + scrollY + 120;
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  if (atEnd && scrollY > 0) return sections.at(-1);
  return sections.findLast((one) => one.getBoundingClientRect().top <= line) ?? sections[0];
};
const markSection = () => {
  const section = sectionInView(pages.get(state.component).sections);
  for (const one of sectionNav.querySelectorAll("a"))
    one.toggleAttribute("aria-current", one.hash === `#${section.id}`);
  if (sectionSelect.value !== section.id) sectionSelect.value = section.id;
};
const goTo = (id) => {
  document.getElementById(id)?.scrollIntoView();
  history.replaceState(null, "", addressOf({ ...state, section: id }));
};

/** Shows what is in `state`. */
const show = () => {
  const theme = themes.get(state.theme);
  if (!Object.hasOwn(theme.colors, state.color)) state.color = "light";
  setStyleTheme(theme);
  document.documentElement.dataset.cuttleColor = state.color;
  themeSelect.value = state.theme;
  options(
    colorSelect,
    Object.keys(theme.colors).map((name) => [name, name]),
    state.color,
  );
  originalBox.checked = state.original;

  const look = { theme: state.theme, color: state.color };
  for (const page of pages.values()) for (const box of page.boxes) box.setLook(look);
  if (!pages.has(state.component)) {
    const component = COMPONENTS.find(({ name }) => name === state.component);
    pages.set(state.component, makePage(component, look));
  }
  const page = pages.get(state.component);
  // Hidden and not removed: a frame that is taken out of the page starts again.
  if (!page.element.isConnected) find("pages").append(page.element);
  for (const other of pages.values()) other.element.hidden = other !== page;
  for (const box of page.boxes) box.setOriginal(state.original);

  for (const one of componentNav.querySelectorAll("a")) {
    const { name } = one.dataset;
    one.href = addressOf({ ...state, component: name, section: "" });
    one.toggleAttribute("aria-current", name === state.component);
  }
  const entries = page.sections.map((one) => [one.id, one.querySelector("h3").textContent]);
  sectionNav.replaceChildren(
    ...entries.map(([id, title]) => link(title, addressOf({ ...state, section: id }))),
  );
  options(sectionSelect, entries, entries[0][0]);
  history.replaceState(null, "", addressOf(state));
  markSection();
};
const change = (next) => {
  Object.assign(state, next);
  show();
};
const openMenu = (open) => {
  componentNav.toggleAttribute("data-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
};

for (const category of CATEGORIES) {
  const components = COMPONENTS.filter((one) => one.category === category);
  if (components.length === 0) continue;
  const title = document.createElement("h2");
  title.textContent = category;
  title.id = `category-${idOf(category)}`;
  componentNav.append(title);
  for (const { name, title: text } of components) {
    const entry = link(text, "");
    entry.dataset.name = name;
    componentNav.append(entry);
  }
}
options(
  themeSelect,
  THEMES.map(({ name, label }) => [name, label]),
  state.theme,
);

themeSelect.addEventListener("change", () => change({ theme: themeSelect.value }));
colorSelect.addEventListener("change", () => change({ color: colorSelect.value }));
originalBox.addEventListener("change", () => change({ original: originalBox.checked }));
find("report").addEventListener("click", () => {
  const address = reportAddress({
    component: COMPONENTS.find(({ name }) => name === state.component).title,
    theme: THEMES.find(({ name }) => name === state.theme).label,
    state: { ...state, section: sectionSelect.value },
    browser: navigator.userAgent,
  });
  open(address, "_blank", "noopener");
});
sectionSelect.addEventListener("change", () => goTo(sectionSelect.value));
menuButton.addEventListener("click", () => openMenu(!componentNav.hasAttribute("data-open")));

/** Follows a link in the page, unless it is opened in another tab. */
const follow = (nav, action) =>
  nav.addEventListener("click", (event) => {
    const target = event.target.closest("a");
    if (!target || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    action(target);
  });
follow(componentNav, (target) => {
  openMenu(false);
  if (target.dataset.name === state.component) return;
  history.pushState(null, "", target.href);
  change({ component: target.dataset.name, section: "" });
  scrollTo(0, 0);
});
follow(sectionNav, (target) => goTo(target.hash.slice(1)));
addEventListener("keydown", (event) => {
  if (event.key === "Escape" && componentNav.hasAttribute("data-open")) {
    openMenu(false);
    menuButton.focus();
  }
});
addEventListener("popstate", () => {
  change(readAddress());
  if (state.section) document.getElementById(state.section)?.scrollIntoView();
});
let queued = false;
addEventListener(
  "scroll",
  () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      markSection();
    });
  },
  { passive: true },
);

// The menus stay below the title bar, whose height depends on the theme and the window.
const bar = document.querySelector("header");
new ResizeObserver(() =>
  document.documentElement.style.setProperty("--bar", `${bar.offsetHeight}px`),
).observe(bar);

show();
if (state.section) {
  // The boxes above it get their height when their frames are ready, so go there again then.
  const until = performance.now() + 2000;
  const stay = () => {
    document.getElementById(state.section)?.scrollIntoView();
    if (performance.now() < until) requestAnimationFrame(stay);
  };
  const stop = () => (state.section = "");
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"])
    addEventListener(type, stop, { once: true });
  stay();
}
