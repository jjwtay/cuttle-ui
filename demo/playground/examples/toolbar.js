/** The examples of the toolbar. */
import { icon, SHAPES } from "./shared.js";

const PATHS = {
  ...SHAPES,
  pointer: "M6 3l12 9-5.5 1L10 19z",
  hand: "M8 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v9a6 6 0 0 1-6 6c-3 0-4-1.5-7-6 0 0 2-2 4 1z",
  zoom: "M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.5 15.5 21 21M10.5 8v5M8 10.5h5",
  pen: "M4 20l1-4L16 5l3 3L8 19z",
  text: "M5 6V4h14v2M12 4v16M9 20h6",
  shapes: "M4 4h8v8H4zM16 11a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9",
  ruler: "M3 15 15 3l6 6L9 21zM7 11l2 2M10 8l3 3M13 5l2 2",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5",
  layers: "M12 3 3 8l9 5 9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5",
  info: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 11v6M12 7.5v.01",
  chat: "M4 5h16v11H9l-5 4z",
  history: "M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5M12 8v4l3 2",
};
/** A button of the whole app. Its text comes and goes with a switch. */
const both = (name, label, more = "") =>
  `<cuttle-button variant="text" icon-only aria-label="${label}" title="${label}"${more}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="${PATHS[name]}" /></svg></cuttle-button>`;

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
  category: "Navigation",
  examples: [
    {
      title: "In an app",
      text: "Tools at the left, and buttons at the right that open a panel. Switch between skinny and normal bars, and between icons and text.",
      wide: true,
      height: 480,
      code: `<style>
  body { display: flex; flex-direction: column; box-sizing: border-box; height: 480px; margin: 0; padding: 0; }
  .middle { display: flex; flex: 1; min-height: 0; }
  main { display: grid; flex: 1; gap: 12px; place-content: center; justify-items: center; }
  aside { box-sizing: border-box; width: 200px; padding: 16px; border-inline-start: 1px solid var(--cuttle-color-border); }
  aside[hidden] { display: none; }
</style>

<cuttle-app-bar size="small">
  <span slot="title">Station map</span>
  <cuttle-button variant="text">File</cuttle-button>
  <cuttle-button variant="text">Edit</cuttle-button>
  <cuttle-button slot="end" intent="primary">Share</cuttle-button>
</cuttle-app-bar>
<div class="middle">
  <cuttle-toolbar side="start" size="small" label="Tools">
    ${both("pointer", "Select", " active")}
    ${both("hand", "Move")}
    ${both("zoom", "Zoom")}
    <cuttle-divider></cuttle-divider>
    ${both("pen", "Draw")}
    ${both("text", "Text")}
    ${both("shapes", "Shapes")}
    ${both("ruler", "Measure")}
    ${both("settings", "Settings", ' slot="end"')}
  </cuttle-toolbar>
  <main>
    <cuttle-toggle-group id="size" aria-label="Size" value="small" required>
      <cuttle-toggle value="small">Skinny</cuttle-toggle>
      <cuttle-toggle value="medium">Normal</cuttle-toggle>
    </cuttle-toggle-group>
    <cuttle-toggle-group id="text" aria-label="Text" value="icons" required>
      <cuttle-toggle value="icons">Only icons</cuttle-toggle>
      <cuttle-toggle value="text">With text</cuttle-toggle>
    </cuttle-toggle-group>
  </main>
  <aside hidden></aside>
  <cuttle-toolbar side="end" size="small" label="Panels">
    ${both("layers", "Layers")}
    ${both("info", "Details")}
    ${both("chat", "Comments")}
    ${both("history", "History")}
  </cuttle-toolbar>
</div>

<script type="module">
  const [tools, panels] = document.querySelectorAll("cuttle-toolbar");
  const panel = document.querySelector("aside");
  const activate = (bar, chosen) => {
    for (const one of bar.querySelectorAll("cuttle-button")) one.active = one === chosen;
  };
  tools.addEventListener("click", ({ target }) => {
    const pressed = target.closest("cuttle-button:not([slot])");
    if (pressed) activate(tools, pressed);
  });
  panels.addEventListener("click", ({ target }) => {
    const pressed = target.closest("cuttle-button");
    if (!pressed) return;
    // A second press closes the panel.
    activate(panels, pressed.active ? undefined : pressed);
    panel.hidden = !pressed.active;
    panel.textContent = pressed.title;
  });

  document.querySelector("#size").addEventListener("change", ({ currentTarget }) => {
    for (const bar of document.querySelectorAll("cuttle-app-bar, cuttle-toolbar"))
      bar.size = currentTarget.value;
  });
  document.querySelector("#text").addEventListener("change", ({ currentTarget }) => {
    const withText = currentTarget.value === "text";
    for (const one of document.querySelectorAll("cuttle-toolbar cuttle-button")) {
      const picture = one.querySelector("svg");
      picture.slot = withText ? "start" : "";
      one.iconOnly = !withText;
      one.replaceChildren(picture, withText ? one.title : "");
    }
  });
</script>`,
    },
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
