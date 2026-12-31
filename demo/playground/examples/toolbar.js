/** The examples of the toolbar. */
import { icon } from "./shared.js";

const tool = (name, label, more = "") =>
  `<cuttle-button variant="text" icon-only aria-label="${label}"${more}>${icon(name)}</cuttle-button>`;
/** An app that fills its window, with a place for the bars around the page. */
const APP = `<style>
  body { display: flex; flex-direction: column; box-sizing: border-box; height: 380px; margin: 0; }
  .middle { display: flex; flex: 1; min-height: 0; }
  main { flex: 1; padding: 16px; }
</style>

`;

export const toolbar = {
  name: "toolbar",
  title: "Toolbar",
  category: "Actions",
  examples: [
    {
      title: "At the sides",
      text: "Tools for the page, at any of its sides. Tab goes into a bar once, and the arrow keys go through it. What is in the slot end is at the other end, where the bar goes up to there. Your page places the bars, and says which button is active.",
      height: 380,
      code: `${APP}<div class="middle">
  <cuttle-toolbar label="Tools" id="tools">
    ${tool("plus", "Add", " active")}
    ${tool("search", "Search")}
    ${tool("copy", "Copy")}
    <cuttle-divider></cuttle-divider>
    ${tool("trash", "Delete")}
    ${tool("person", "Me", ' slot="end"')}
  </cuttle-toolbar>
  <main>The page of the app</main>
  <cuttle-toolbar side="end" label="Panels">
    ${tool("mail", "Messages")}
    ${tool("home", "Overview")}
  </cuttle-toolbar>
</div>

<script type="module">
  const tools = document.querySelector("#tools");
  tools.addEventListener("click", ({ target }) => {
    const pressed = target.closest("cuttle-button");
    if (!pressed) return;
    for (const one of tools.querySelectorAll("cuttle-button")) one.active = one === pressed;
  });
</script>`,
    },
    {
      title: "Skinny",
      text: "With the size small it is 32px wide, and the buttons in it are extra small. An app bar has the same size.",
      height: 380,
      code: `${APP}<cuttle-app-bar size="small">
  <span slot="title">Station map</span>
  <cuttle-button variant="text">File</cuttle-button>
  <cuttle-button variant="text">Edit</cuttle-button>
  <cuttle-button slot="end" intent="primary">Share</cuttle-button>
</cuttle-app-bar>
<div class="middle">
  <cuttle-toolbar size="small" label="Tools">
    ${tool("plus", "Add", " active")}
    ${tool("search", "Search")}
    ${tool("copy", "Copy")}
    <cuttle-divider></cuttle-divider>
    ${tool("trash", "Delete")}
    ${tool("person", "Me", ' slot="end"')}
  </cuttle-toolbar>
  <main>The page of the app</main>
  <cuttle-toolbar side="end" size="small" label="Panels">
    ${tool("mail", "Messages")}
    ${tool("home", "Overview")}
  </cuttle-toolbar>
</div>`,
    },
    {
      title: "With text, a menu and toggles",
      text: "Buttons with a text are as wide as the bar. Menus, popovers and tooltips open to the inside of the page. Toggles lie under each other at a side.",
      height: 380,
      code: `${APP}<div class="middle">
  <cuttle-toolbar label="Tools">
    <cuttle-button variant="text">${icon("search", "start")}Search</cuttle-button>
    <cuttle-button variant="text">${icon("copy", "start")}Copy</cuttle-button>
    <cuttle-menu>
      <cuttle-button slot="trigger" variant="text">${icon("plus", "start")}Add</cuttle-button>
      <cuttle-menu-item>A page</cuttle-menu-item>
      <cuttle-menu-item>A picture</cuttle-menu-item>
    </cuttle-menu>
    <cuttle-divider></cuttle-divider>
    <cuttle-toggle-group aria-label="View" value="map">
      <cuttle-toggle value="map">Map</cuttle-toggle>
      <cuttle-toggle value="list">List</cuttle-toggle>
    </cuttle-toggle-group>
  </cuttle-toolbar>
  <main>The page of the app</main>
</div>`,
    },
    {
      title: "At the top or the bottom",
      text: "The arrow keys go to the left and the right then, and dividers turn.",
      code: `<cuttle-toolbar side="top" label="Text">
  <cuttle-toggle-group aria-label="Align" value="left" required>
    <cuttle-toggle value="left" aria-label="Left">${icon("left")}</cuttle-toggle>
    <cuttle-toggle value="center" aria-label="Center">${icon("center")}</cuttle-toggle>
    <cuttle-toggle value="right" aria-label="Right">${icon("right")}</cuttle-toggle>
  </cuttle-toggle-group>
  <cuttle-divider></cuttle-divider>
  ${tool("copy", "Copy")}
  ${tool("trash", "Delete")}
  <cuttle-button slot="end" variant="text">Help</cuttle-button>
</cuttle-toolbar>`,
    },
  ],
};
