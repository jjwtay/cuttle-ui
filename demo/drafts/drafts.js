/**
 * The page with the draft of the data tree. It stands for the app: it has the data, and changes it
 * when the tree says what the reader wants. `theme` and `color` are in the address.
 */
import { setStyleTheme } from "cuttle-ui/theme.js";
import { PlacesMap } from "./map.js";
import { buoys, places } from "./places.js";
import { renderRow } from "./row-widgets.js";

const THEMES = {
  "material-2": async () => (await import("cuttle-ui/themes/material-2.js")).material2,
  "material-3": async () => (await import("cuttle-ui/themes/material-3.js")).material3,
  bootstrap: async () => (await import("cuttle-ui/themes/bootstrap.js")).bootstrap,
  shadcn: async () => (await import("cuttle-ui/themes/shadcn.js")).shadcn,
  fluent: async () => (await import("cuttle-ui/themes/fluent.js")).fluent,
  ios: async () => (await import("cuttle-ui/themes/ios.js")).ios,
};
const COLORS = ["light", "dark", "vibrant"];
const COMPONENTS = "button select skeleton text-field toast toggle-group tree";
const WIDGETS = {
  folder: "my-folder-row",
  pin: "my-pin-row",
  area: "my-area-row",
  feed: "my-feed-row",
};
/** How long the made-up server takes, in milliseconds. */
const SERVER = 600;

const query = new URLSearchParams(location.search);
const root = document.documentElement;
const one = (selector) => document.querySelector(selector);

const showTheme = async (theme, color) => {
  setStyleTheme(await THEMES[theme]());
  root.dataset.cuttleColor = color;
  for (const [name, value] of Object.entries({ theme, color })) query.set(name, value);
  history.replaceState(null, "", `?${query}`);
};
const first = Object.hasOwn(THEMES, query.get("theme") ?? "") ? query.get("theme") : "fluent";
await showTheme(first, COLORS.includes(query.get("color")) ? query.get("color") : "light");
await Promise.all(COMPONENTS.split(" ").map((name) => import(`cuttle-ui/${name}.js`)));
await import("./tree/tree.js");
await import("./area-editor.js");
const { toast } = await import("cuttle-ui/toast.js");

/* The theme and the choices above the draft */

/** One is always chosen. */
const onChoice = (group, change) => {
  let last = group.value;
  group.addEventListener("change", () => {
    if (!group.value) group.value = last;
    last = group.value;
    change(last);
  });
};
one("#theme").value = query.get("theme");
one("#color").value = query.get("color");
one("#theme").addEventListener("change", () => showTheme(one("#theme").value, query.get("color")));
onChoice(one("#color"), (color) => showTheme(query.get("theme"), color));

/* The app */

const tree = one("draft-data-tree");
const undo = one("#undo");
let data = places;
let current;
const before = [];
/** The data before an edit. Dragging a slider is many small changes, and one step to undo. */
let start;

const map = new PlacesMap(one("canvas"), (id) => choose(id, { isFromMap: true }));
const drawMap = () => map.draw(data, (id) => tree.isChecked(id), current);
const setData = (next) => {
  data = next;
  tree.data = next;
  undo.disabled = before.length === 0;
  drawMap();
};
const choose = (id, { isFromMap = false } = {}) => {
  current = id;
  drawMap();
  one("#current").textContent = `Chosen: ${tree.find(id)?.node.name ?? "nothing"}`;
  if (isFromMap) void tree.show(id);
};

/** Another list for one parent. The data that the tree has does not change. */
const withList = (list, parent, change) => {
  if (parent === null) return change(list);
  return list.map((node) =>
    node?.children
      ? {
          ...node,
          children:
            node.id === parent ? change(node.children) : withList(node.children, parent, change),
        }
      : node,
  );
};
/** The data after a move. `index` is the place afterwards. */
const moved = ({ items: [id], into, index }) => {
  const { node, parent } = tree.find(id);
  const from = parent?.id ?? null;
  const without = withList(data, from, (list) => list.filter((row) => row?.id !== id));
  return withList(without, into, (list) => list.toSpliced(index, 0, node));
};

/** Puts what came from the server at its place. */
const addBuoys = (from, to) => {
  const list = Array.from(
    { length: buoys.length },
    (_, at) => tree.find("buoys").node.children[at],
  );
  for (let at = from; at <= to; at += 1) list[at] ??= buoys[at];
  setData(withList(data, "buoys", () => list));
};

tree.rowWidgets = WIDGETS;
tree.editWidgets = { area: "my-area-editor" };
// Only folders have something in them, and what is live stays where it is.
tree.canMove = ({ node, into }) =>
  node.kind !== "feed" && into?.kind !== "feed" && !(into && !into.children) && !isLive(node);
const isLive = ({ id }) => id.startsWith("buoy");

tree.addEventListener("cuttle-click", (event) => {
  // A press shows it on the map, so that only the checkbox hides it.
  event.preventDefault();
  choose(event.detail.item);
});
tree.addEventListener("change", drawMap);
tree.addEventListener("cuttle-load", ({ detail }) => {
  setTimeout(() => addBuoys(detail.first, detail.last), SERVER);
});
tree.addEventListener("cuttle-move", ({ detail }) => {
  const [id] = detail.items;
  const { node } = tree.find(id);
  before.push(data);
  start = undefined;
  setData(moved(detail));
  if (tree.isShown(id) || tree.settings.afterMove === "follow") return;
  const where = tree.find(id);
  toast(
    `${node.name} is now number ${(where.at + 1).toLocaleString("en")} in ${where.parent?.name ?? "the list"}`,
    { action: { label: "Show it", onClick: () => void tree.show(id, { focus: true }) } },
  );
});
undo.addEventListener("click", () => {
  start = undefined;
  setData(before.pop());
});

tree.addEventListener("my-edit", ({ detail: { id, changes, isDone } }) => {
  start ??= data;
  if (isDone) {
    before.push(start);
    start = undefined;
  }
  const parent = tree.find(id).parent?.id ?? null;
  setData(
    withList(data, parent, (list) =>
      list.map((node) => (node?.id === id ? { ...node, ...changes } : node)),
    ),
  );
  if (isDone) hear("my-edit", { id, changes });
});

const log = one("#log");
const hear = (type, detail) => {
  const line = document.createElement("li");
  line.textContent = `${type} ${JSON.stringify(detail)}`;
  log.prepend(line);
  while (log.childElementCount > 6) log.lastElementChild.remove();
};
for (const type of [
  "cuttle-load",
  "cuttle-page",
  "cuttle-move",
  "cuttle-open",
  "cuttle-close",
  "cuttle-click",
  "change",
])
  tree.addEventListener(type, ({ detail }) => hear(type, detail));

/* The search, which is a part of the app */

const found = one("#found");
const named = (list) =>
  list.filter(Boolean).flatMap((node) => [node, ...named(node.children ?? [])]);
one("#search").addEventListener("input", () => {
  const text = one("#search").value.trim().toLowerCase();
  const all = text
    ? [...new Map([...named(data), ...buoys].map((node) => [node.id, node])).values()]
    : [];
  const hits = all.filter(({ name }) => name.toLowerCase().includes(text)).slice(0, 5);
  found.replaceChildren(
    ...hits.map(({ id, name }) => {
      const button = Object.assign(document.createElement("cuttle-button"), {
        size: "small",
        variant: "soft",
        textContent: name,
      });
      button.addEventListener("click", () => {
        // What the tree does not have yet, the app has to hand in first.
        const at = buoys.findIndex((buoy) => buoy.id === id);
        if (!tree.find(id)) addBuoys(at, at);
        choose(id);
        void tree.show(id, { focus: true });
      });
      return button;
    }),
  );
});

onChoice(one("#rows"), (value) => {
  tree.renderRow =
    value === "function" ? renderRow : value === "text" ? ({ name }) => name : undefined;
  tree.draw();
});
onChoice(one("#size"), (value) => (tree.settings = { pageSize: Number(value) }));
onChoice(one("#pager"), (value) => (tree.settings = { pagerPlace: value }));
onChoice(one("#after"), (value) => (tree.settings = { afterMove: value }));
onChoice(one("#button"), (value) => (tree.settings = { hasMenuButton: value === "button" }));

setData(places);
tree.checked = places.map(({ id }) => id);
tree.toggle("areas", true);
tree.toggle("places", true);
log.replaceChildren();
drawMap();
root.dataset.ready = "";
