/** The packages that only some widgets need, and that an app installs itself for them. */

/** What an app adds to its import map, with where it is after `npm install`. */
export const FILES = {
  "d3-shape": "node_modules/d3-shape/dist/d3-shape.mjs",
  "d3-path": "node_modules/d3-path/dist/d3-path.mjs",
  "d3-array": "node_modules/d3-array/dist/d3-array.mjs",
};
/** What comes with a package, so that nobody installs it, but the import map needs it too. */
const WITH = { "d3-shape": ["d3-path"] };

/** The mark in the menu and beside the title. */
export const needsBadge = () => {
  const badge = document.createElement("cuttle-badge");
  badge.variant = "outline";
  badge.intent = "warning";
  badge.textContent = "Needs d3";
  return badge;
};

const add = (parent, tag, text) => {
  const element = document.createElement(tag);
  element.append(...text);
  parent.append(element);
  return element;
};

/** The box at the top of the page of a widget, with what to do. */
export const needsBox = (needs) => {
  const box = document.createElement("div");
  box.className = "needs";
  const strong = document.createElement("strong");
  strong.textContent = "This widget needs another package.";
  add(box, "p", [strong, " Install it:"]);
  add(box, "pre", [`npm install ${needs.join(" ")}`]);
  add(box, "p", ['Without a build step, also add this to the "imports" of your import map:']);
  const names = needs.flatMap((name) => [name, ...(WITH[name] ?? [])]);
  add(box, "pre", [names.map((name) => `"${name}": "/${FILES[name]}"`).join(",\n")]);
  return box;
};
