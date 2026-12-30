/** Draws the toolbars at the sides, with a normal and a skinny size. */
import { choice, icon, make } from "./icons.js";

const TOOLS = [
  ["pointer", "Select"],
  ["hand", "Move"],
  ["zoom", "Zoom"],
  null,
  ["pen", "Draw"],
  ["text", "Text"],
  ["shapes", "Shapes"],
  ["ruler", "Measure"],
];
const PANELS = [
  ["layers", "Layers"],
  ["info", "Details"],
  ["chat", "Comments"],
  ["history", "History"],
];
const button = ([name, label], extra = "") =>
  `<cuttle-button variant="text" intent="neutral" icon-only aria-label="${label}" title="${label}" ${extra}>${icon(name)}</cuttle-button>`;
const toolbar = (side, label, items, end) =>
  `<div class="toolbar" role="toolbar" aria-orientation="vertical" aria-label="${label}" data-side="${side}">
    ${items.map((item) => (item ? button(item, `data-tool="${item[1]}"`) : "<cuttle-divider></cuttle-divider>")).join("")}
    <span class="end">${button(end)}</span>
  </div>`;

/** Marks the pressed tool. One that can close goes off again. */
const activate = (bar, pressed, canClose) => {
  for (const one of bar.querySelectorAll("[data-tool]"))
    one.active = one === pressed && !(canClose && one.active);
};

export const draw = (stage, options) => {
  const box = make(`<div class="window">
    <cuttle-app-bar>
      ${button(["menu", "Menu"], 'slot="start"')}
      <span slot="title">Station map</span>
      <cuttle-button variant="text" intent="neutral">File</cuttle-button>
      <cuttle-button variant="text" intent="neutral">Edit</cuttle-button>
      <cuttle-button variant="text" intent="neutral">View</cuttle-button>
      ${button(["search", "Search"], 'slot="end"')}
      ${button(["bell", "Messages"], 'slot="end"')}
      <cuttle-button slot="end">Share</cuttle-button>
    </cuttle-app-bar>
    <div class="middle">
      ${toolbar("start", "Tools", TOOLS, ["settings", "Settings"])}
      <div class="page">The page of the app</div>
      <aside class="panel" hidden><h3></h3><p>What the app shows here.</p></aside>
      ${toolbar("end", "Panels", PANELS, ["dots", "More"])}
    </div>
  </div>`);
  stage.append(box);

  const [left, right] = box.querySelectorAll(".toolbar");
  const panel = box.querySelector(".panel");
  left.addEventListener("click", ({ target }) => {
    const pressed = target.closest("[data-tool]");
    if (pressed) activate(left, pressed, false);
  });
  right.addEventListener("click", ({ target }) => {
    const pressed = target.closest("[data-tool]");
    if (!pressed) return;
    activate(right, pressed, true);
    panel.hidden = !pressed.active;
    panel.querySelector("h3").textContent = pressed.dataset.tool;
  });
  activate(left, left.querySelector("[data-tool]"), false);
  // Up and down go through a toolbar, as in the component.
  for (const bar of [left, right])
    bar.addEventListener("keydown", (event) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (!step) return;
      const all = [...bar.querySelectorAll("cuttle-button")];
      all.at((all.indexOf(event.target) + step) % all.length)?.focus();
      event.preventDefault();
    });

  options.append(
    choice("Size", { skinny: "Skinny", medium: "Normal" }, "skinny", (size) => {
      box.toggleAttribute("data-skinny", size === "skinny");
      // The app bar is the real one, and changes its own buttons.
      box.querySelector("cuttle-app-bar").size = size === "skinny" ? "small" : "medium";
      for (const one of box.querySelectorAll(".toolbar cuttle-button")) {
        one.size = size === "skinny" ? "extra-small" : "medium";
      }
    }),
    choice("Text", { icons: "Only icons", text: "With text" }, "icons", (value) => {
      for (const bar of [left, right]) {
        bar.toggleAttribute("data-text", value === "text");
        for (const one of bar.querySelectorAll("cuttle-button")) {
          one.iconOnly = value !== "text";
          one.innerHTML = `${one.querySelector("svg").outerHTML}${value === "text" ? one.title : ""}`;
          const picture = one.querySelector("svg");
          if (value === "text") picture.setAttribute("slot", "start");
          else picture.removeAttribute("slot");
        }
      }
    }),
  );
};
