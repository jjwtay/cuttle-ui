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
      text: "Any depth works, though one level is easier to use. A submenu opens beside its item, on hover or a click. On a phone, or without room on either side, it takes the place of its menu, and then only a click opens it.",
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
      title: "From the bottom of a phone",
      text: "With from-bottom it comes from the bottom of the window, where a thumb reaches it: always, or only on a phone. Drag it down, press beside it, or press Cancel to leave it. Submenus take its place.",
      height: 440,
      width: 390,
      code: `<cuttle-menu from-bottom="always">
  <cuttle-button slot="trigger">More</cuttle-button>
  <cuttle-menu-item value="copy">${icon("copy", "start")}Copy</cuttle-menu-item>
  <cuttle-menu-item>
    ${icon("mail", "start")}Share
    <cuttle-menu slot="submenu">
      <cuttle-menu-item>Mail</cuttle-menu-item>
      <cuttle-menu-item>Copy the link</cuttle-menu-item>
    </cuttle-menu>
  </cuttle-menu-item>
  <cuttle-menu-item value="delete" intent="danger">${icon("trash", "start")}Delete</cuttle-menu-item>
</cuttle-menu>`,
    },
    {
      title: "Hold something down",
      text: "hold-for has the id of something that opens the menu too, when a finger or the mouse holds it for half a second. Not everybody can do that, so the menu keeps its button.",
      height: 480,
      width: 390,
      code: `<img id="photo" src="./pictures/reine.svg" alt="Reine in the evening" style="width: 100%; border-radius: 8px" />
<cuttle-menu from-bottom="always" hold-for="photo">
  <cuttle-button slot="trigger" variant="text">More</cuttle-button>
  <cuttle-menu-item value="copy">${icon("copy", "start")}Copy</cuttle-menu-item>
  <cuttle-menu-item value="delete" intent="danger">${icon("trash", "start")}Delete</cuttle-menu-item>
</cuttle-menu>`,
    },
    {
      title: "Submenus that open with a click",
      text: "With submenu-on, moving the mouse opens and closes nothing. Another click closes a submenu. Set it on the outermost menu.",
      height: 280,
      code: `<cuttle-menu submenu-on="click">
  <cuttle-button slot="trigger">File</cuttle-button>
  <cuttle-menu-item>New</cuttle-menu-item>
  <cuttle-menu-item>
    Share
    <cuttle-menu slot="submenu">
      <cuttle-menu-item>Mail</cuttle-menu-item>
      <cuttle-menu-item>Print</cuttle-menu-item>
    </cuttle-menu>
  </cuttle-menu-item>
  <cuttle-menu-item>
    Export
    <cuttle-menu slot="submenu">
      <cuttle-menu-item>PDF</cuttle-menu-item>
      <cuttle-menu-item>CSV</cuttle-menu-item>
    </cuttle-menu>
  </cuttle-menu-item>
</cuttle-menu>`,
    },
    {
      title: "Submenus in the place of their menu",
      text: "As on a phone, on every screen. The first item goes back.",
      height: 280,
      code: `<cuttle-menu submenus="replace">
  <cuttle-button slot="trigger">File</cuttle-button>
  <cuttle-menu-item>New</cuttle-menu-item>
  <cuttle-menu-item>
    Share
    <cuttle-menu slot="submenu">
      <cuttle-menu-item>Mail</cuttle-menu-item>
      <cuttle-menu-item>Print</cuttle-menu-item>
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

export const drawer = {
  name: "drawer",
  title: "Drawer",
  category: "Popups",
  examples: [
    {
      title: "Basic",
      original: "drawer-basic",
      height: 360,
      code: `<cuttle-button id="open" intent="primary">Open</cuttle-button>

<cuttle-drawer id="drawer" closable>
  <span slot="title">Filters</span>
  <cuttle-checkbox checked>In stock</cuttle-checkbox>
  <cuttle-button slot="actions" id="done" intent="primary">Done</cuttle-button>
</cuttle-drawer>

<script type="module">
  const drawer = document.querySelector("#drawer");
  document.querySelector("#open").addEventListener("click", () => drawer.show());
  document.querySelector("#done").addEventListener("click", () => drawer.close());
</script>`,
    },
    {
      title: "Sides",
      height: 360,
      code: `${["start", "end", "top", "bottom"]
        .map(
          (side) => `<cuttle-button data-side="${side}">${side}</cuttle-button>
<cuttle-drawer side="${side}" closable>
  <span slot="title">At the ${side}</span>
  Press Escape, or beside it, to close it.
</cuttle-drawer>`,
        )
        .join("\n")}

<script type="module">
  for (const button of document.querySelectorAll("[data-side]"))
    button.addEventListener("click", () => button.nextElementSibling.show());
</script>`,
    },
    {
      title: "Beside the page",
      text: "The page stays usable, for example to see what a setting does.",
      height: 360,
      code: `<cuttle-button intent="primary">Open</cuttle-button>
<cuttle-text-field label="Still works"></cuttle-text-field>

<cuttle-drawer non-modal closable>
  <span slot="title">Settings</span>
  <cuttle-switch>Large text</cuttle-switch>
</cuttle-drawer>

<script type="module">
  const drawer = document.querySelector("cuttle-drawer");
  document.querySelector("cuttle-button").addEventListener("click", () => drawer.show());
</script>`,
    },
  ],
};

export const popover = {
  name: "popover",
  title: "Popover",
  category: "Popups",
  examples: [
    {
      title: "Basic",
      original: "popover-basic",
      height: 220,
      code: `<cuttle-popover>
  <cuttle-button slot="trigger">Details</cuttle-button>
  <span slot="title">Oslo</span>
  It lies at the end of a fjord, with forests on all other sides.
</cuttle-popover>`,
    },
    {
      title: "With controls",
      text: "The keyboard goes to what has autofocus.",
      height: 300,
      code: `<cuttle-popover label="Rename">
  <cuttle-button slot="trigger">Rename</cuttle-button>
  <form style="display: grid; gap: 12px; width: 220px">
    <cuttle-text-field autofocus label="Name" value="Notes" size="small"></cuttle-text-field>
    <cuttle-button type="submit" intent="primary" size="small">Save</cuttle-button>
  </form>
</cuttle-popover>

<script type="module">
  document.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("cuttle-popover").close();
  });
</script>`,
    },
  ],
};
