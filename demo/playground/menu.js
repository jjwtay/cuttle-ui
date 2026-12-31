/** The menu of the components: groups that open and close, and a field to find one. */
import "cuttle-ui/badge.js";
import "cuttle-ui/nav.js";
import "cuttle-ui/text-field.js";

import { CATEGORIES, COMPONENTS } from "./examples.js";
import { needsBadge } from "./needs.js";

/** One line in a menu. */
export const navItem = (text, href) => {
  const element = document.createElement("cuttle-nav-item");
  element.textContent = text;
  element.href = href;
  return element;
};

const makeGroup = (category) => {
  const group = document.createElement("cuttle-nav-group");
  group.label = category;
  group.collapsible = true;
  for (const { name, title, needs } of COMPONENTS.filter((one) => one.category === category)) {
    const item = navItem(title, "");
    item.dataset.name = name;
    if (needs) item.append(" ", needsBadge());
    group.append(item);
  }
  return group;
};

/** Fills the menu, and returns what changes it. */
export const makeMenu = ({ nav, field, none }) => {
  const groups = CATEGORIES.map(makeGroup);
  nav.append(...groups);
  const items = [...nav.querySelectorAll("cuttle-nav-item")];
  /** The groups that were open before the reader looked for something. */
  let before;

  const search = () => {
    const words = field.value.trim().toLowerCase();
    if (words) before ??= groups.filter((group) => group.open);
    for (const group of groups) {
      const isAll = group.label.toLowerCase().includes(words);
      const own = items.filter((item) => item.parentElement === group);
      for (const item of own)
        item.hidden = !isAll && !item.textContent.toLowerCase().includes(words);
      group.hidden = own.every((item) => item.hidden);
      if (words) group.open = true;
      else if (before) group.open = before.includes(group);
    }
    if (!words) before = undefined;
    none.textContent = groups.every((group) => group.hidden) ? "No component has this name" : "";
  };
  field.addEventListener("input", search);
  field.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && field.value.trim()) items.find((item) => !item.hidden)?.click();
  });

  return {
    items,
    /** Marks this component, and opens its group. */
    setCurrent(name, addressFor) {
      field.value = "";
      search();
      for (const item of items) {
        item.href = addressFor(item.dataset.name);
        const isCurrent = item.dataset.name === name;
        // Only for another one: the reader can close the group, and then change the theme.
        if (isCurrent && !item.current) item.parentElement.open = true;
        item.current = isCurrent;
      }
    },
  };
};
