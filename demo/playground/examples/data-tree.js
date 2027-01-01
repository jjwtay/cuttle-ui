/** The examples of the data tree. */

const TREE = (attributes = "") =>
  `<cuttle-data-tree label="Layers"${attributes} style="max-width: 360px"></cuttle-data-tree>`;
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
  tags: ["cuttle-data-tree-item"],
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
