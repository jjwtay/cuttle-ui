/** The playground: the title bar, the menus, and the page of the chosen component. */
import "cuttle-ui/app-bar.js";
import "cuttle-ui/button.js";
import "cuttle-ui/checkbox.js";
import "cuttle-ui/drawer.js";
import "cuttle-ui/nav.js";
import "cuttle-ui/select.js";
import { setStyleTheme } from "cuttle-ui/theme.js";

import { addressOf, readAddress } from "./address.js";
import { cssOf } from "./editor/colors.js";
import { makeEditor } from "./editor/editor.js";
import { additionsOf, addTo } from "./editor/styles.js";
import { yourColors, yourStyles } from "./editor/yours.js";
import { CATEGORIES, COMPONENTS } from "./examples.js";
import { makePage } from "./page.js";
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
const drawer = find("drawer");
const editorDrawer = find("editor");
const EDITOR_WIDTH = 320;
const root = document.documentElement;

const themes = new Map(
  await Promise.all(
    THEMES.map(async (theme) => [theme.name, (await import(theme.module))[theme.export]]),
  ),
);
const pages = new Map();
const state = { ...readAddress() };
if (!themes.has(state.theme) && !yourStyles.has(state.theme)) state.theme = THEMES[0].name;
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
const navItem = (text, href) => {
  const element = document.createElement("cuttle-nav-item");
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
  for (const one of sectionNav.querySelectorAll("cuttle-nav-item"))
    one.current = one.href.endsWith(`#${section.id}`);
  if (sectionSelect.value !== section.id) sectionSelect.value = section.id;
};
const goTo = (id) => {
  document.getElementById(id)?.scrollIntoView();
  history.replaceState(null, "", addressOf({ ...state, section: id }));
};

/** The style theme that is shown: the one of ours, and what the reader changed in it. */
const shownStyle = () => {
  // Ours win: a new version can have a name that the reader took before.
  const own = themes.has(state.theme) ? undefined : yourStyles.get(state.theme);
  const name = own?.base ?? state.theme;
  const theme = themes.get(name);
  return { name, theme, changes: own && additionsOf(own, theme) };
};
/** Applies the themes to the page and to the examples, and returns what the examples need. */
const paint = () => {
  const { name, theme, changes } = shownStyle();
  const made = Object.fromEntries(
    yourColors.names().map((one) => [one, cssOf(yourColors.get(one))]),
  );
  const colors = { ...made, ...theme.colors };
  if (!Object.hasOwn(colors, state.color)) state.color = "light";
  setStyleTheme({ ...(changes ? addTo(theme, changes) : theme), colors });
  root.dataset.cuttleColor = state.color;
  const isMade = !Object.hasOwn(theme.colors, state.color);
  const look = {
    theme: name,
    style: changes,
    color: state.color,
    custom: isMade ? made[state.color] : undefined,
    dark: isMade ? yourColors.get(state.color).scheme === "dark" : state.color === "dark",
  };
  for (const page of pages.values()) for (const box of page.boxes) box.setLook(look);
  return look;
};
/** Fills a dropdown of the title bar with ours and those of the reader. */
const showChoice = (select, ours, yours, value) => {
  const entries = [...ours, ...yours.names().map((name) => [name, `${name} (yours)`])];
  // Not on every change: a slider sends many while it moves.
  const key = entries.flat().join();
  if (select.dataset.key !== key) options(select, entries, value);
  select.dataset.key = key;
  select.value = value;
};
const showChoices = () => {
  const ours = THEMES.map(({ name, label }) => [name, label]);
  showChoice(themeSelect, ours, yourStyles, state.theme);
  const colors = Object.keys(shownStyle().theme.colors).map((name) => [name, name]);
  showChoice(colorSelect, colors, yourColors, state.color);
};

/** Shows what is in `state`. */
const show = () => {
  const look = paint();
  showChoices();
  showInEditor();
  originalBox.checked = state.original;

  if (!pages.has(state.component)) {
    const component = COMPONENTS.find(({ name }) => name === state.component);
    pages.set(state.component, makePage(component, look));
  }
  const page = pages.get(state.component);
  // Hidden and not removed: a frame that is taken out of the page starts again.
  if (!page.element.isConnected) find("pages").append(page.element);
  for (const other of pages.values()) other.element.hidden = other !== page;
  for (const box of page.boxes) box.setOriginal(state.original);

  for (const one of componentNav.querySelectorAll("cuttle-nav-item")) {
    const { name } = one.dataset;
    one.href = addressOf({ ...state, component: name, section: "" });
    one.current = name === state.component;
  }
  const entries = page.sections.map((one) => [one.id, one.querySelector("h3").textContent]);
  sectionNav.replaceChildren(
    ...entries.map(([id, title]) => navItem(title, addressOf({ ...state, section: id }))),
  );
  options(sectionSelect, entries, entries[0][0]);
  history.replaceState(null, "", addressOf(state));
  markSection();
};
const change = (next) => {
  Object.assign(state, next);
  show();
};
/** Fits the page in the room that it has: the editor lies beside it in a large window. */
const place = () => {
  const beside = editorDrawer.open && innerWidth > 1050;
  const width = innerWidth - (beside ? EDITOR_WIDTH : 0);
  root.classList.toggle("editing", beside);
  root.classList.toggle("narrow", width <= 1250);
  root.classList.toggle("small", width <= 1050);
  const target = width <= 1050 ? drawer : find("side");
  if (target !== drawer) drawer.close();
  if (componentNav.parentElement !== target) target.append(componentNav);
};

let painting = false;
/** Shows a theme from the editor. */
const showMade = (next) => {
  const isNew = Object.entries(next).some(([key, value]) => state[key] !== value);
  Object.assign(state, next);
  showChoices();
  if (isNew) {
    history.replaceState(null, "", addressOf(state));
    showInEditor();
  }
  // A slider sends many changes while it moves.
  if (painting) return;
  painting = true;
  requestAnimationFrame(() => {
    painting = false;
    paint();
  });
};
const editor = makeEditor(editorDrawer, {
  themes,
  showColor: (color) => showMade({ color }),
  showStyle: (theme) => showMade({ theme }),
});
/** Says in the editor which themes are shown. */
function showInEditor() {
  const { theme } = shownStyle();
  editor.setShown({ style: state.theme, color: state.color, colors: theme.colors });
  // The editor keeps colors of ours, so that it can be read whatever the reader makes.
  const own = Object.hasOwn(theme.colors, state.color) ? undefined : yourColors.get(state.color);
  for (const element of document.querySelectorAll("#editor, #editor ~ cuttle-dialog"))
    element.dataset.cuttleColor = own?.scheme ?? state.color;
}

for (const category of CATEGORIES) {
  const components = COMPONENTS.filter((one) => one.category === category);
  if (components.length === 0) continue;
  const group = document.createElement("cuttle-nav-group");
  group.label = category;
  componentNav.append(group);
  for (const { name, title: text } of components) {
    const entry = navItem(text, "");
    entry.dataset.name = name;
    group.append(entry);
  }
}
themeSelect.addEventListener("change", () => change({ theme: themeSelect.value }));
colorSelect.addEventListener("change", () => change({ color: colorSelect.value }));
originalBox.addEventListener("change", () => change({ original: originalBox.checked }));
find("report").addEventListener("click", () => {
  const address = reportAddress({
    component: COMPONENTS.find(({ name }) => name === state.component).title,
    theme: THEMES.find(({ name }) => name === shownStyle().name).label,
    // Only the reader has the themes of the reader.
    state: { ...state, theme: shownStyle().name, section: sectionSelect.value },
    browser: navigator.userAgent,
  });
  open(address, "_blank", "noopener");
});
sectionSelect.addEventListener("change", () => goTo(sectionSelect.value));
menuButton.addEventListener("click", () => drawer.show());
addEventListener("resize", place);
find("customize").addEventListener("click", () => {
  if (editorDrawer.open) editorDrawer.close();
  else editorDrawer.show();
});
for (const type of ["cuttle-open", "cuttle-closed"]) editorDrawer.addEventListener(type, place);
place();

/** Follows a link in the page, unless it is opened in another tab. */
const follow = (nav, action) =>
  nav.addEventListener("click", (event) => {
    const target = event.target.closest("cuttle-nav-item");
    if (!target || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    action(target);
  });
follow(componentNav, (target) => {
  drawer.close();
  if (target.dataset.name === state.component) return;
  history.pushState(null, "", target.href);
  change({ component: target.dataset.name, section: "" });
  scrollTo(0, 0);
});
follow(sectionNav, (target) => goTo(target.href.split("#")[1]));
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
const bar = find("bar");
new ResizeObserver(() =>
  document.documentElement.style.setProperty("--bar", `${bar.offsetHeight}px`),
).observe(bar);

show();
const items = [...componentNav.querySelectorAll("cuttle-nav-item")];
await Promise.all(items.map((one) => one.updateComplete));
items.find((one) => one.current)?.scrollIntoView({ block: "nearest" });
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
