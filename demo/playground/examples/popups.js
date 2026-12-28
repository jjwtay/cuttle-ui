/** The examples of what opens above the page. */
import { icon, ROW } from "./shared.js";

const OPEN = `<cuttle-button intent="primary" onclick="this.nextElementSibling.show()">Open</cuttle-button>
`;
const CLOSE = `onclick="this.closest('cuttle-dialog').close()"`;

export const dialog = {
  name: "dialog",
  title: "Dialog",
  category: "Popups",
  examples: [
    {
      title: "Basic",
      original: "dialog-basic",
      height: 340,
      code: `${OPEN}<cuttle-dialog>
  <span slot="title">Delete this file?</span>
  <span slot="description">You cannot take this back.</span>
  <cuttle-button slot="actions" variant="text" ${CLOSE}>Cancel</cuttle-button>
  <cuttle-button slot="actions" intent="danger" ${CLOSE}>Delete</cuttle-button>
</cuttle-dialog>`,
    },
    {
      title: "With a form and a close button",
      height: 480,
      code: `${OPEN}<cuttle-dialog closable>
  <span slot="title">New contact</span>
  <form id="contact" style="display: grid; gap: 16px; padding-top: 8px">
    <cuttle-text-field name="name" label="Name" required></cuttle-text-field>
    <cuttle-select name="kind" label="Kind">
      <cuttle-option value="work">Work</cuttle-option>
      <cuttle-option value="home">Home</cuttle-option>
    </cuttle-select>
  </form>
  <cuttle-button slot="actions" intent="primary"
    onclick="document.querySelector('#contact').requestSubmit()">Save</cuttle-button>
</cuttle-dialog>

<script type="module">
  document.querySelector("#contact").addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("cuttle-dialog").close();
  });
</script>`,
    },
    {
      title: "Long content",
      height: 400,
      code: `${OPEN}<cuttle-dialog closable>
  <span slot="title">Terms</span>
  ${"<p>Everything in here is an example, and there is a lot of it.</p>\n  ".repeat(12)}<cuttle-button slot="actions" intent="primary" ${CLOSE}>Agree</cuttle-button>
</cuttle-dialog>`,
    },
    {
      title: "Asking before it closes",
      text: "The event says why it closes: escape, button or backdrop.",
      height: 320,
      code: `${OPEN}<cuttle-dialog closable>
  <span slot="title">Try to leave</span>
  <span id="reason">Only the cross closes this one.</span>
</cuttle-dialog>

<script type="module">
  document.querySelector("cuttle-dialog").addEventListener("cuttle-close", (event) => {
    if (event.detail.reason === "button") return;
    event.preventDefault();
    document.querySelector("#reason").textContent = "Not with: " + event.detail.reason;
  });
</script>`,
    },
  ],
};

export const menu = {
  name: "menu",
  tags: ["cuttle-menu-item", "cuttle-menu-group", "cuttle-menu-divider"],
  title: "Menu",
  category: "Popups",
  examples: [
    {
      title: "Basic",
      original: "menu-basic",
      height: 300,
      code: `<cuttle-menu>
  <cuttle-button slot="trigger">Edit</cuttle-button>
  <cuttle-menu-item value="copy">${icon("copy", "start")}Copy<span slot="end">Ctrl+C</span></cuttle-menu-item>
  <cuttle-menu-item value="paste" disabled>Paste</cuttle-menu-item>
  <cuttle-menu-divider></cuttle-menu-divider>
  <cuttle-menu-item value="delete" intent="danger">${icon("trash", "start")}Delete</cuttle-menu-item>
</cuttle-menu>
<output></output>

<script type="module">
  document.querySelector("cuttle-menu").addEventListener("cuttle-select", (event) => {
    document.querySelector("output").textContent = event.detail.value;
  });
</script>`,
    },
    {
      title: "Submenus",
      text: "Any depth works, though one level is easier to use. In a narrow window a submenu takes the place of its menu.",
      height: 340,
      code: `<cuttle-menu>
  <cuttle-button slot="trigger">File</cuttle-button>
  <cuttle-menu-item>New</cuttle-menu-item>
  <cuttle-menu-item>
    Share
    <cuttle-menu slot="submenu">
      <cuttle-menu-item>Mail</cuttle-menu-item>
      <cuttle-menu-item>
        Other
        <cuttle-menu slot="submenu">
          <cuttle-menu-item>Copy the link</cuttle-menu-item>
          <cuttle-menu-item>Print</cuttle-menu-item>
        </cuttle-menu>
      </cuttle-menu-item>
    </cuttle-menu>
  </cuttle-menu-item>
  <cuttle-menu-item>Close</cuttle-menu-item>
</cuttle-menu>`,
    },
    {
      title: "Groups and checkable items",
      height: 380,
      code: `<cuttle-menu>
  <cuttle-button slot="trigger" variant="outline">View</cuttle-button>
  <cuttle-menu-group label="Show">
    <cuttle-menu-item type="checkbox" checked>Grid</cuttle-menu-item>
    <cuttle-menu-item type="checkbox">Ruler</cuttle-menu-item>
  </cuttle-menu-group>
  <cuttle-menu-divider></cuttle-menu-divider>
  <cuttle-menu-group label="Window">
    <cuttle-menu-item>Full screen</cuttle-menu-item>
  </cuttle-menu-group>
</cuttle-menu>`,
    },
  ],
};

export const tooltip = {
  name: "tooltip",
  title: "Tooltip",
  category: "Popups",
  examples: [
    {
      title: "Basic",
      original: "tooltip-basic",
      height: 160,
      code: `${ROW}<cuttle-tooltip content="Copies the text">
  <cuttle-button icon-only variant="text" aria-label="Copy">${icon("copy")}</cuttle-button>
</cuttle-tooltip>
<cuttle-tooltip content="Opens at once" delay="0">
  <cuttle-button>At once</cuttle-button>
</cuttle-tooltip>`,
    },
    {
      title: "Sides",
      text: "When there is no room, it goes to the other side.",
      height: 240,
      code: `<style>
  body { display: grid; grid-template-columns: repeat(2, max-content); gap: 40px; padding: 60px 100px; }
</style>

${["top", "right", "bottom", "left"]
  .map(
    (side) =>
      `<cuttle-tooltip side="${side}" content="On the ${side}"><cuttle-button>${side}</cuttle-button></cuttle-tooltip>`,
  )
  .join("\n")}`,
    },
  ],
};
