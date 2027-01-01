/** Runs inside the frame of each example: loads its components, applies the theme, and reports. */
import { setStyleTheme } from "cuttle-ui/theme.js";

import { addTo } from "./editor/styles.js";
import { THEMES } from "./themes.js";

/** The tags that do not have a module of their own. */
const MODULES = {
  "cuttle-option": "select",
  "cuttle-date-shortcut": "date-range-picker",
  "cuttle-radio": "radio-group",
  "cuttle-tab": "tabs",
  "cuttle-tab-panel": "tabs",
  "cuttle-menu-item": "menu",
  "cuttle-menu-group": "menu",
  "cuttle-menu-divider": "menu",
  "cuttle-toaster": "toast",
  "cuttle-accordion-item": "accordion",
  "cuttle-toggle": "toggle-group",
  "cuttle-list-item": "list",
  "cuttle-breadcrumb-item": "breadcrumb",
  "cuttle-nav-item": "nav",
  "cuttle-nav-group": "nav",
  "cuttle-tab-bar-item": "tab-bar",
  "cuttle-tree-item": "tree",
  "cuttle-data-tree-item": "data-tree",
  "cuttle-data-tree-pager": "data-tree",
  "cuttle-grid-header": "data-grid",
  "cuttle-ribbon-tab": "ribbon",
  "cuttle-ribbon-group": "ribbon",
  "cuttle-ribbon-item": "ribbon",
  "cuttle-swipe-action": "swipe",
  "cuttle-carousel-item": "carousel",
};
const report = (message) => parent.postMessage(message, "*");
const reportHeight = () =>
  report({ type: "height", height: document.documentElement.offsetHeight });

/** Loads only the components that the example uses, as an app does. */
const load = () => {
  const tags = new Set(
    [...document.querySelectorAll(":not(:defined)")].map((one) => one.localName),
  );
  const names = [...tags]
    .filter((tag) => tag.startsWith("cuttle-"))
    .map((tag) => MODULES[tag] ?? tag.slice("cuttle-".length));
  return Promise.all([...new Set(names)].map((name) => import(`cuttle-ui/${name}.js`)));
};
/** `style` and `custom` are what the reader made: changes to the theme, and a color theme. */
const apply = async ({ theme, style: changes, color, custom }) => {
  const entry = THEMES.find(({ name }) => name === theme) ?? THEMES[0];
  const ours = (await entry.load())[entry.export];
  const style = changes ? addTo(ours, changes) : ours;
  setStyleTheme(custom ? { ...style, colors: { ...style.colors, [color]: custom } } : style);
  document.documentElement.dataset.cuttleColor = color;
};
addEventListener("message", (event) => {
  if (event.source === parent) void apply(event.data);
});

// The theme first, so that the components never show without it.
await apply(JSON.parse(document.documentElement.dataset.look));
await load();
new MutationObserver(() => void load()).observe(document.body, { childList: true, subtree: true });
new ResizeObserver(reportHeight).observe(document.documentElement);
// A browser does not draw a frame that is out of view, so that observer says nothing there yet.
await Promise.all([...document.querySelectorAll("*")].map((one) => one.updateComplete));
reportHeight();
document.fonts.addEventListener("loadingdone", reportHeight);
report({ type: "ready" });
