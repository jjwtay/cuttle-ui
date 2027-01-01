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
  ],
};
