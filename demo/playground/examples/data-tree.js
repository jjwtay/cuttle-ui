/** The examples of the data tree. */

const TREE = (attributes = "", style = "max-width: 360px") =>
  `<cuttle-data-tree label="Layers"${attributes} style="${style}"></cuttle-data-tree>`;
/** With a height of its own, it scrolls by itself. */
const TALL = "max-width: 360px; height: 320px; overflow: auto";
const LAYERS = `[
    {
      id: "places",
      name: "Places",
      kind: "folder",
      children: [
        { id: "harbor", name: "Old Harbor", kind: "pin", color: "crimson" },
        { id: "museum", name: "Museum", kind: "pin", color: "teal" },
      ],
    },
    { id: "zone", name: "Quiet zone", kind: "area", color: "#7c3aed", width: 4 },
  ]`;

export const dataTree = {
  name: "data-tree",
  tags: ["cuttle-data-tree-item", "cuttle-data-tree-pager"],
  title: "Data tree",
  category: "Data",
  text: "A tree from the data of your app, which also draws the rows. For a short one that is written in HTML, use the tree view.",
  examples: [
    {
      title: "Basic",
      text: "Every row needs an id and a name. cuttle-click says which row is pressed, with all of its data.",
      code: `${TREE()}
<p id="what">Nothing yet</p>

<script type="module">
  const tree = document.querySelector("cuttle-data-tree");
  tree.data = ${LAYERS};
  tree.openRows = ["places"];
  tree.addEventListener("cuttle-click", ({ detail: { row } }) => {
    document.querySelector("#what").textContent = row.name + " is " + row.kind;
  });
</script>`,
    },
    {
      title: "Your own rows",
      text: "A web component for each kind of row gets the data in row. Without one, the row shows its name. The arrow, the focus and the keyboard stay those of the tree.",
      code: `${TREE()}

<script type="module">
  customElements.define(
    "my-pin-row",
    class extends HTMLElement {
      set row({ name, color }) {
        const dot = document.createElement("span");
        dot.style.cssText = "display: inline-block; width: 10px; height: 10px; border-radius: 5px";
        dot.style.background = color;
        this.replaceChildren(dot, " ", name);
      }
    },
  );

  const tree = document.querySelector("cuttle-data-tree");
  tree.rowWidgets = { pin: "my-pin-row", area: "my-pin-row" };
  tree.data = ${LAYERS};
  tree.openRows = ["places"];
</script>`,
    },
    {
      title: "Rows from a function",
      text: "renderRow gives an element or a text. Without an answer, the row is drawn as before.",
      code: `${TREE()}

<script type="module">
  const tree = document.querySelector("cuttle-data-tree");
  tree.renderRow = ({ name, children }) => {
    if (children) return name + " (" + children.length + ")";
  };
  tree.data = ${LAYERS};
</script>`,
    },
    {
      title: "Many rows",
      text: "Each folder has pages of its own, of 25 rows or of page-size. The pager stays in view for as long as its rows do. Page Up and Page Down turn the page from any row, and a press on the number lets the reader type one.",
      code: `${TREE(' size="small" guides', TALL)}

<script type="module">
  const places = (folder, count) =>
    Array.from({ length: count }, (_, at) => ({
      id: folder + "-" + (at + 1),
      name: "Place " + (at + 1),
    }));

  const tree = document.querySelector("cuttle-data-tree");
  tree.data = [
    { id: "north", name: "North", children: places("north", 3200) },
    { id: "south", name: "South", children: places("south", 60) },
    { id: "notes", name: "Notes" },
  ];
  tree.openRows = ["north"];
</script>`,
    },
    {
      title: "Rows from a server",
      text: "total says how many rows a folder has. Those that are missing show as gray shapes, and cuttle-load asks for the ones on the page. Hand in other data with each of them at its place.",
      code: `${TREE("", TALL)}

<script type="module">
  // It stands for your server.
  const getPlaces = async (folder, first, last) => {
    await new Promise((done) => setTimeout(done, 1000));
    return Array.from({ length: last - first + 1 }, (_, at) => ({
      id: folder + "-" + (first + at),
      name: "Place " + (first + at + 1),
    }));
  };

  const tree = document.querySelector("cuttle-data-tree");
  tree.data = [
    { id: "north", name: "North", total: 1200 },
    { id: "south", name: "South", total: 40 },
  ];
  tree.addEventListener("cuttle-load", async ({ detail: { row, first, last } }) => {
    const places = await getPlaces(row.id, first, last);
    tree.data = tree.data.map((folder) => {
      if (folder.id !== row.id) return folder;
      const children = [...(folder.children ?? [])];
      for (const [at, place] of places.entries()) children[first + at] = place;
      return { ...folder, children };
    });
  });
</script>`,
    },
    {
      title: "Checkboxes",
      text: "Checking a folder also counts for its other pages, and for rows that your app has not handed in yet. So there are two lists, as short as possible: checked, and unchecked for what is in those and is not. Space checks a row too.",
      code: `${TREE(" multiple guides", TALL)}
<p id="what">Nothing yet</p>

<script type="module">
  const places = (folder, count) =>
    Array.from({ length: count }, (_, at) => ({
      id: folder + "-" + (at + 1),
      name: "Place " + (at + 1),
    }));

  const tree = document.querySelector("cuttle-data-tree");
  tree.data = [
    // Only 25 of them are here.
    { id: "north", name: "North", total: 1200, children: places("north", 25) },
    { id: "south", name: "South", children: places("south", 4) },
    { id: "old", name: "Cannot be checked", disabled: true },
  ];
  tree.openRows = ["north", "south"];
  tree.checked = ["south"];
  tree.unchecked = ["south-2"];

  tree.addEventListener("change", ({ detail }) => {
    const { row, parents, state, changes, checked, unchecked } = detail;
    const path = [...parents, row].map(({ name }) => name).join(" / ");
    document.querySelector("#what").textContent =
      path + " is " + (state ? "checked" : "not checked") + ". Rows that change: " + changes.length +
      ". Checked: " + (checked.join(", ") || "none") +
      (unchecked.length ? ", but not " + unchecked.join(", ") : "");
  });
</script>`,
    },
    {
      title: "Moving rows",
      text: "Drag a row above or below another one, or into a folder. Hold it over a closed folder to open that, or over the pages to turn them. With a finger, hold the row for a moment first. For the menu, right-click a row, press the dots on it, or hold a finger on it and let go. A row with children, also with none in them yet, can have others in it, and canMove says which. With the keyboard, Alt with an arrow, Home or End moves a row, and Alt with Enter opens the menu. On a Mac, Alt is Option. The tree never changes your data: cuttle-move says what the reader wants, and your app hands in the new data.",
      code: `${TREE(" movable guides page-size='10'", TALL)}
<p id="what">Nothing yet</p>

<script type="module">
  const places = (folder, count) =>
    Array.from({ length: count }, (_, at) => ({
      id: folder + "-" + (at + 1),
      name: folder + " " + (at + 1),
    }));

  const tree = document.querySelector("cuttle-data-tree");
  tree.data = [
    { id: "north", name: "North", kind: "folder", children: places("Pier", 64) },
    { id: "south", name: "South", kind: "folder", children: places("Beach", 3) },
    { id: "empty", name: "Empty", kind: "folder", children: [] },
    { id: "locked", name: "Locked", kind: "folder", locked: true, children: places("Ruin", 2) },
  ];
  tree.openRows = ["north", "south"];
  // Nothing goes into the locked one, and only folders are at the top.
  // Only rows with children can have others in them, so it is not asked about a pier.
  tree.canMove = (row, into) => (into ? !into.locked : row.kind === "folder");

  // For rows in rows. The guide has the same for a flat list, a number for the order and a server.
  const changeIn = (rows, [parent, ...others], change) =>
    parent
      ? rows.map((row) =>
          row.id === parent.id ? { ...row, children: changeIn(row.children, others, change) } : row,
        )
      : change(rows);
  tree.addEventListener("cuttle-move", ({ detail }) => {
    const { items, parents, index, before, after } = detail;
    const [from] = items;
    const without = changeIn(tree.data, from.parents, (rows) => rows.toSpliced(from.index, 1));
    tree.data = changeIn(without, parents, (rows) => rows.toSpliced(index, 0, from.row));
    document.querySelector("#what").textContent =
      items[0].row.name + " goes to place " + (index + 1) + " of " + (parents.at(-1)?.name ?? "the top") +
      ", after " + (before?.name ?? "nothing") + " and before " + (after?.name ?? "nothing");
  });
</script>`,
    },
    {
      title: "Your own items in the menu",
      text: "menuItems gives what comes first in the menu of a row, and cuttle-select says what is chosen, for which row. Rows that do not move can have a menu too. The button under the tree opens the same menu with showMenu().",
      code: `${TREE()}
<p><cuttle-button id="actions" variant="outline">Actions for the chosen row</cuttle-button></p>

<script type="module">
  const tree = document.querySelector("cuttle-data-tree");
  tree.data = ${LAYERS};
  tree.openRows = ["places"];
  tree.value = "harbor";

  const item = (value, text, settings) =>
    Object.assign(document.createElement("cuttle-menu-item"), { value, textContent: text }, settings);
  tree.menuItems = (row) => [
    item("copy", "Make a copy"),
    item("delete", "Delete", { disabled: row.kind === "folder" }),
  ];

  // Does something with the list that the row is in.
  const change = (rows, id, what) =>
    rows.some((row) => row.id === id)
      ? what(rows)
      : rows.map((row) => (row.children ? { ...row, children: change(row.children, id, what) } : row));
  let copies = 0;
  const copyOf = ({ id, name, children, ...rest }) => ({
    ...rest,
    id: id + "-copy-" + (copies += 1),
    name: name + " copy",
    ...(children && { children: children.map(copyOf) }),
  });
  tree.addEventListener("cuttle-select", ({ detail: { value, row, index } }) => {
    tree.data = change(tree.data, row.id, (list) =>
      value === "delete" ? list.toSpliced(index, 1) : list.toSpliced(index + 1, 0, copyOf(row)),
    );
  });
  document.querySelector("#actions").addEventListener("click", () => tree.showMenu(tree.value));
</script>`,
    },
    {
      title: "Your own sign instead of a checkbox",
      text: "An eye for each layer. Your component gets info next to row: whether it is checked, open and more, with the functions choose() and toggle(). This app has a flag on each row in its data, and change says which ones to set. Space still works.",
      code: `<style>
  cuttle-data-tree-item::part(checkbox) { display: none }
  my-layer-row { display: flex; align-items: center; gap: 8px }
  my-layer-row button { all: unset; cursor: pointer; display: flex; padding: 4px }
  my-layer-row .hidden { color: var(--cuttle-color-on-surface-muted) }
</style>
${TREE(" multiple")}
<p id="what"></p>

<script type="module">
  const EYE = "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z";
  customElements.define(
    "my-layer-row",
    class extends HTMLElement {
      // The tree sets row first, and then info, again after every change.
      set info({ checked, choose }) {
        // The row itself tells a screen reader that it is checked, so the button is only for the mouse.
        this.innerHTML = \`<button tabindex="-1" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="\${EYE}"/>\${checked ? "" : '<path d="M4 20L20 4"/>'}
          </svg></button><span></span>\`;
        const [button, text] = this.children;
        button.onclick = choose;
        text.textContent = this.row.name + (checked === "mixed" ? " (some)" : "");
        text.className = checked ? "" : "hidden";
      }
    },
  );

  const tree = document.querySelector("cuttle-data-tree");
  tree.rowWidgets = { layer: "my-layer-row" };
  tree.openRows = ["roads"];
  tree.data = [
    {
      id: "roads", name: "Roads", kind: "layer", visible: true,
      children: [
        { id: "main", name: "Main roads", kind: "layer", visible: true },
        { id: "paths", name: "Paths", kind: "layer", visible: false },
      ],
    },
    { id: "water", name: "Water", kind: "layer", visible: true },
  ];
  tree.checked = ["main", "water"];

  const show = () => {
    const flags = (rows) =>
      rows.flatMap(({ id, visible, children = [] }) => [id + ": " + visible, ...flags(children)]);
    document.querySelector("#what").textContent = "In the data: " + flags(tree.data).join(", ");
  };
  show();
  tree.addEventListener("change", ({ detail: { changes } }) => {
    const states = new Map(changes.map(({ row, state }) => [row.id, state]));
    const update = (row) => ({
      ...row,
      visible: states.has(row.id) ? states.get(row.id) !== false : row.visible,
      ...(row.children && { children: row.children.map(update) }),
    });
    tree.data = tree.data.map(update);
    show();
  });
</script>`,
    },
    {
      title: "Your own elements",
      text: "A trial, which can still change. Your class extends that of our row, and the tree makes yours. The keyboard, the checkboxes and the look of the theme stay, and you change what you want: what shows in the row, and what a screen reader hears.",
      code: `<style>
  my-row::part(problems) { margin-inline-start: auto; color: var(--cuttle-color-danger-text) }
</style>
${TREE(" multiple")}

<script type="module">
  import { CuttleDataTreeItem } from "cuttle-ui/data-tree.js";

  customElements.define(
    "my-row",
    class extends CuttleDataTreeItem {
      get problems() {
        const count = this.row?.problems;
        return count ? count + " problems" : "";
      }
      // What a screen reader hears.
      get spoken() {
        return [super.spoken, this.problems].filter(Boolean).join(", ");
      }
      // What shows after the checkbox.
      texts() {
        const sign = document.createElement("small");
        sign.part = "problems";
        sign.textContent = this.problems;
        return [super.texts(), sign];
      }
    },
  );

  const tree = document.querySelector("cuttle-data-tree");
  tree.elements = { row: "my-row" };
  tree.openRows = ["roads"];
  tree.data = [
    {
      id: "roads",
      name: "Roads",
      children: [
        { id: "main", name: "Main roads", problems: 3 },
        { id: "paths", name: "Paths" },
      ],
    },
    { id: "water", name: "Water", problems: 12 },
  ];
</script>`,
    },
    {
      title: "Going to a row",
      text: "Your app searches, because it knows its data. showRow() opens what is around a row, turns to its page, and puts it in view.",
      code: `<cuttle-text-field label="Go to a place" value="1234" help="A number from 1 to 3200" inputmode="numeric" style="max-width: 360px"></cuttle-text-field>
${TREE("", TALL)}

<script type="module">
  const places = Array.from({ length: 3200 }, (_, at) => ({
    id: "place-" + (at + 1),
    name: "Place " + (at + 1),
  }));

  const tree = document.querySelector("cuttle-data-tree");
  tree.data = [{ id: "north", name: "North", children: places }];

  const field = document.querySelector("cuttle-text-field");
  field.addEventListener("change", async () => {
    const isThere = await tree.showRow("place-" + field.value);
    field.error = isThere ? "" : "There is no such place";
  });
  // At the start, the component can still be loading.
  await customElements.whenDefined("cuttle-data-tree");
  tree.showRow("place-1234");
</script>`,
    },
    {
      title: "A form under a row",
      text: "The arrow opens it. Arrow right goes into it, and Escape back. The form says what changes, and the app hands in other data. Nobody has tried this with a screen reader yet.",
      code: `${TREE()}

<script type="module">
  import "cuttle-ui/color-picker.js";
  import "cuttle-ui/slider.js";

  customElements.define(
    "my-area-form",
    class extends HTMLElement {
      connectedCallback() {
        this.style.cssText = "display: grid; gap: 12px";
      }
      // This comes again after every change. The fields stay, so that the reader can go on.
      set row({ color, width }) {
        if (!this.firstChild)
          this.innerHTML = \`<cuttle-color-picker label="Color" size="small"></cuttle-color-picker>
            <cuttle-slider label="Width" size="small" min="1" max="9" show-value></cuttle-slider>\`;
        const [first, second] = this.children;
        first.value = color;
        second.value = width;
        this.onchange = () =>
          this.dispatchEvent(
            new CustomEvent("my-edit", {
              bubbles: true,
              detail: { color: first.value, width: second.value },
            }),
          );
      }
    },
  );

  const tree = document.querySelector("cuttle-data-tree");
  tree.renderRow = ({ name, color }) => {
    const text = document.createElement("span");
    text.textContent = name;
    text.style.borderInlineStart = color && "8px solid " + color;
    text.style.paddingInlineStart = "8px";
    return text;
  };
  tree.editWidgets = { area: "my-area-form" };
  tree.data = ${LAYERS};
  tree.openRows = ["zone"];
  tree.addEventListener("my-edit", ({ detail }) => {
    tree.data = tree.data.map((row) => (row.kind === "area" ? { ...row, ...detail } : row));
  });
</script>`,
    },
    {
      title: "All of it together",
      text: "A small editor for the layers of a map. Checking shows a layer, its place in the tree says what is on top, and an open area has a form for its color and size. Press a row or the map to go from one to the other. The tree only says what the reader wants: the app has the data, draws the map, and can undo each step.",
      code: `<style>
  .app { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)) }
  canvas { width: 100%; height: 360px; background: #e0f2fe; border-radius: 8px }
  .dot { display: inline-block; width: 12px; height: 12px; border-radius: 6px; margin-inline-end: 8px }
  my-area-form { display: grid; gap: 12px }
</style>
<p><cuttle-button id="undo" size="small" variant="outline" disabled>Undo</cuttle-button></p>
<div class="app">
  <cuttle-data-tree label="Layers" multiple movable guides style="height: 360px; overflow: auto"></cuttle-data-tree>
  <canvas role="img" aria-label="A map with the layers that are checked"></canvas>
</div>

<script type="module">
  import "cuttle-ui/color-picker.js";
  import "cuttle-ui/slider.js";

  const tree = document.querySelector("cuttle-data-tree");
  const canvas = document.querySelector("canvas");
  const undo = document.querySelector("#undo");

  /* The data, which looks like chance and is always the same */
  const COLORS = ["#2563eb", "#dc2626", "#059669", "#d97706", "#7c3aed"];
  const chance = (seed) => Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
  const places = (id, name, count) =>
    Array.from({ length: count }, (_, at) => ({
      id: id + "-" + (at + 1), name: name + " " + (at + 1), visible: true, color: COLORS[at % 5],
      x: chance(count + at), y: chance(count * 2 + at), size: 4,
    }));
  const area = (name, color, x, y) =>
    ({ id: name, name, kind: "area", visible: true, color, x, y, size: 60 });
  let data = [
    { id: "areas", name: "Areas", kind: "folder", children: [
      area("Harbor zone", "#60a5fa", 0.35, 0.4), area("Old town", "#f87171", 0.5, 0.55), area("City park", "#4ade80", 0.65, 0.4),
    ] },
    { id: "places", name: "Places", kind: "folder", children: [
      { id: "lights", name: "Lighthouses", kind: "folder", children: places("light", "Lighthouse", 45) },
      ...places("place", "Place", 1200),
    ] },
  ];

  /* Changes the rows in a folder, or one row, and copies what is around it */
  const changeIn = (rows, [parent, ...others], change) =>
    parent
      ? rows.map((row) =>
          row.id === parent.id ? { ...row, children: changeIn(row.children, others, change) } : row,
        )
      : change(rows);
  const changeEach = (rows, change) =>
    rows.map((row) => change(row.children ? { ...row, children: changeEach(row.children, change) } : row));
  const layersIn = (rows) => rows.flatMap((row) => (row.children ? layersIn(row.children) : row));

  /* The map. What is higher in the tree is on top */
  let current;
  const draw = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    Object.assign(canvas, { width: width * devicePixelRatio, height: height * devicePixelRatio });
    const pen = canvas.getContext("2d");
    pen.scale(devicePixelRatio, devicePixelRatio);
    for (const { id, color, size, visible, x, y } of layersIn(data).toReversed()) {
      if (!visible) continue;
      pen.beginPath();
      pen.arc(x * width, y * height, size, 0, Math.PI * 2);
      pen.fillStyle = color;
      pen.fill();
      pen.strokeStyle = id === current ? "#111827" : "#ffffff";
      pen.lineWidth = id === current ? 4 : 1;
      pen.stroke();
    }
  };
  new ResizeObserver(draw).observe(canvas);
  canvas.addEventListener("click", ({ offsetX, offsetY }) => {
    const { clientWidth: width, clientHeight: height } = canvas;
    const found = layersIn(data).find(({ size, visible, x, y }) =>
      visible && Math.hypot(x * width - offsetX, y * height - offsetY) <= size);
    current = found?.id;
    if (found) tree.showRow(found.id);
    draw();
  });

  /* Every change goes through here. A slider says many, which are one step to undo */
  const steps = [];
  let start;
  const show = (next) => {
    tree.data = data = next;
    tree.checked = layersIn(data).filter(({ visible }) => visible).map(({ id }) => id);
    tree.unchecked = [];
    draw();
  };
  const change = (next, isDone = true) => {
    start ??= data;
    show(next);
    if (!isDone) return;
    steps.push(start);
    start = undefined;
    undo.disabled = false;
  };
  undo.addEventListener("click", () => {
    show(steps.pop());
    undo.disabled = steps.length === 0;
  });

  /* How a row looks, and the form under an area */
  tree.renderRow = ({ name, children, color }) => {
    if (children) return name + " (" + children.length.toLocaleString() + ")";
    const text = document.createElement("span");
    text.innerHTML = '<span class="dot"></span>';
    text.firstChild.style.background = color;
    text.append(name);
    return text;
  };
  customElements.define(
    "my-area-form",
    class extends HTMLElement {
      #row;
      set row(row) {
        this.#row = row;
        if (!this.firstChild) this.#make();
        const [color, size] = this.children;
        if (color.value !== row.color) color.value = row.color;
        if (size.value !== row.size) size.value = row.size;
      }
      #make() {
        this.innerHTML = \`<cuttle-color-picker label="Color" size="small"></cuttle-color-picker>
          <cuttle-slider label="Size" size="small" min="10" max="120" show-value></cuttle-slider>\`;
        const say = ({ type }) => {
          const [color, size] = this.children;
          // A color that is not finished yet is empty.
          const changes = { color: color.value || this.#row.color, size: size.value };
          const detail = { id: this.#row.id, changes, isDone: type === "change" };
          this.dispatchEvent(new CustomEvent("my-edit", { bubbles: true, detail }));
        };
        this.addEventListener("input", say);
        this.addEventListener("change", say);
      }
    },
  );
  tree.editWidgets = { area: "my-area-form" };

  /* What the tree says */
  tree.canMove = (row, into) => into || row.kind === "folder";
  tree.addEventListener("cuttle-move", ({ detail: { items: [from], parents, index } }) => {
    const without = changeIn(data, from.parents, (rows) => rows.toSpliced(from.index, 1));
    change(changeIn(without, parents, (rows) => rows.toSpliced(index, 0, from.row)));
  });
  tree.addEventListener("change", ({ detail: { changes } }) => {
    const states = new Map(changes.map(({ row, state }) => [row.id, state]));
    change(changeEach(data, (row) =>
      row.children || !states.has(row.id) ? row : { ...row, visible: states.get(row.id) }));
  });
  tree.addEventListener("my-edit", ({ detail: { id, changes, isDone } }) => {
    change(changeEach(data, (row) => (row.id === id ? { ...row, ...changes } : row)), isDone);
  });
  tree.addEventListener("cuttle-click", (event) => {
    // A press shows where it is, so that only the checkbox hides it.
    event.preventDefault();
    current = event.detail.row.id;
    draw();
  });

  tree.openRows = ["areas", "places"];
  show(data);
</script>`,
    },
  ],
};
