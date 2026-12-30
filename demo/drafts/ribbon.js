/** Draws a ribbon: tabs with groups of commands, instead of a title bar. */
import { choice, icon, make } from "./icons.js";

const large = (name, label, menu = false) => ({ kind: "large", name, label, menu });
const small = (name, label, extra = {}) => ({ kind: "small", name, label, ...extra });
const TABS = [
  {
    label: "Home",
    groups: [
      {
        label: "Clipboard",
        icon: "paste",
        items: [
          large("paste", "Paste", true),
          small("cut", "Cut"),
          small("copy", "Copy"),
          small("brush", "Copy the format"),
        ],
      },
      { label: "Text", icon: "text", more: true, items: [{ kind: "text" }] },
      {
        label: "Data",
        icon: "table",
        items: [
          large("refresh", "Refresh"),
          large("import", "Import", true),
          small("filter", "Filter", { on: true }),
          small("sort", "Sort"),
          small("group", "Group", { menu: true }),
        ],
      },
      { label: "Colors", icon: "palette", more: true, items: [{ kind: "samples" }] },
      {
        label: "Find",
        icon: "search",
        items: [
          small("search", "Find"),
          small("pointer", "Choose", { menu: true }),
          small("bell", "Alerts"),
        ],
      },
    ],
  },
  {
    label: "Insert",
    groups: [
      { label: "Tables", icon: "table", items: [large("table", "Table", true)] },
      {
        label: "Charts",
        icon: "chart",
        items: [
          large("chart", "Chart", true),
          small("line", "Line"),
          small("pie", "Pie"),
          small("grid", "Heat map"),
        ],
      },
      {
        label: "Other",
        icon: "image",
        items: [large("image", "Picture"), small("link", "Link"), small("text", "Text")],
      },
    ],
  },
  {
    label: "View",
    groups: [
      {
        label: "Panels",
        icon: "layers",
        items: [
          large("layers", "Layers"),
          small("info", "Details", { on: true }),
          small("history", "History"),
          small("chat", "Comments"),
        ],
      },
      {
        label: "Zoom",
        icon: "zoom",
        items: [large("zoom", "Zoom"), small("grid", "Grid"), small("ruler", "Ruler")],
      },
    ],
  },
  {
    label: "Chart",
    context: true,
    groups: [
      {
        label: "Kind",
        icon: "chart",
        items: [large("chart", "Bars"), large("line", "Line"), large("pie", "Pie")],
      },
      { label: "Colors", icon: "palette", items: [{ kind: "samples" }] },
      {
        label: "Parts",
        icon: "list",
        items: [
          small("text", "Title", { on: true }),
          small("list", "Legend", { on: true }),
          small("grid", "Lines"),
        ],
      },
    ],
  },
];
const PALETTES = [
  ["primary", "info", "success"],
  ["success", "warning", "danger"],
  ["secondary", "neutral", "primary"],
  ["danger", "primary", "warning"],
];
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>';
const pressed = (on) => (on === undefined ? "" : ` aria-pressed="${on}"`);
const command = ({ kind, name, label, menu, on }) =>
  `<button type="button" class="command ${kind}" title="${label}"${pressed(on)}${menu ? ' aria-haspopup="menu"' : ""}>${icon(name)}<span class="word">${label}</span>${menu ? arrow : ""}</button>`;
const only = (name, label, on) =>
  `<button type="button" class="command" title="${label}" aria-label="${label}"${pressed(on)}>${icon(name)}</button>`;
const KINDS = {
  large: command,
  small: command,
  text: () => `<div class="lines">
    <div><cuttle-select size="small" aria-label="Font" value="a"><cuttle-option value="a">Inter</cuttle-option><cuttle-option value="b">Georgia</cuttle-option></cuttle-select>
    <cuttle-select size="small" aria-label="Size" value="14"><cuttle-option value="12">12</cuttle-option><cuttle-option value="14">14</cuttle-option><cuttle-option value="18">18</cuttle-option></cuttle-select></div>
    <div>${only("bold", "Bold", true)}${only("italic", "Italic", false)}${only("underline", "Underline", false)}${only("left", "To the left", true)}${only("center", "In the middle", false)}${only("list", "List", false)}</div>
  </div>`,
  samples: () =>
    `<div class="samples">${PALETTES.map(
      (colors, index) =>
        `<button type="button" aria-label="Colors ${index + 1}" aria-pressed="${index === 0}"><i>${colors
          .map(
            (color, place) =>
              `<b style="--c:var(--cuttle-color-${color});--h:${[60, 100, 78][place]}%"></b>`,
          )
          .join("")}</i></button>`,
    ).join("")}</div>`,
};
const groupOf = ({ label, icon: name, more, items }) =>
  make(`<div class="group" role="group" aria-label="${label}" data-level="0">
    <div class="commands-of">${items.map((item) => KINDS[item.kind](item)).join("")}</div>
    <div class="caption">${label}${more ? `<button type="button" class="command" title="More for ${label}" aria-label="More for ${label}">${icon("corner")}</button>` : ""}</div>
    <cuttle-popover label="${label}"><button type="button" slot="trigger" class="command large">${icon(name)}<span class="word">${label}</span>${arrow}</button></cuttle-popover>
  </div>`);
const button = (name, label) =>
  `<cuttle-button class="xs" size="small" variant="text" intent="neutral" icon-only aria-label="${label}" title="${label}">${icon(name)}</cuttle-button>`;
const quick = `<div class="quick">${button("save", "Save")}${button("undo", "Undo")}${button("redo", "Redo")}</div>`;
const end = `<div class="quick"><cuttle-button class="xs" size="small" intent="primary">Share</cuttle-button></div>`;

/** Moves what is in a group into its popover, or back. */
const setLevel = (group, level) => {
  group.dataset.level = level;
  const content = group.querySelector(".commands-of");
  const popover = group.querySelector("cuttle-popover");
  if (level === 2) popover.append(content);
  else if (content.parentElement !== group) group.prepend(content);
};

export const draw = (stage, options, query) => {
  const ribbon = make(`<div class="ribbon">
    <div class="title-row">${quick}<span class="space"></span><span class="name">Station report</span><span class="space"></span>${end}</div>
    <div class="tab-row">
      <cuttle-menu><cuttle-button slot="trigger" class="xs" size="small" intent="primary">File</cuttle-button>
        <cuttle-menu-item>New</cuttle-menu-item><cuttle-menu-item>Open</cuttle-menu-item><cuttle-menu-item>Print</cuttle-menu-item></cuttle-menu>
      <cuttle-tabs label="Commands" value="Home">${TABS.map(({ label, context }) => `<cuttle-tab value="${label}"${context ? ' class="context" hidden' : ""}>${label}</cuttle-tab>`).join("")}</cuttle-tabs>
      <span class="space"></span>
      <span class="name in-tabs">Station report</span>
      <span class="space"></span>
      <span class="in-tabs">${quick}</span>
      <span class="in-tabs">${end}</span>
      <span class="toggle">${button("up", "Hide the commands")}</span>
    </div>
    <div class="commands" role="toolbar" aria-label="Commands"></div>
  </div>`);
  const page = make(`<div class="page"><button type="button" aria-pressed="false">
    <svg viewBox="0 0 90 50" aria-hidden="true"><path d="M4 2v44h82M10 36l14-14 12 7 16-20 14 12 16-12"/></svg>Temperature by day</button></div>`);
  const box = make('<div class="window"></div>');
  box.append(ribbon, page);
  stage.append(box);

  const tabs = ribbon.querySelector("cuttle-tabs");
  const commands = ribbon.querySelector(".commands");
  const state = { height: "full", from: "full" };

  /** The groups at the end get smaller first, and only as far as is needed. */
  const fit = () => {
    const groups = [...commands.children];
    for (const group of groups) setLevel(group, 0);
    for (const level of [1, 2])
      for (const group of groups.toReversed()) {
        if (commands.scrollWidth <= commands.clientWidth) return;
        setLevel(group, level);
      }
  };
  const showTab = () => {
    const { groups } = TABS.find(({ label }) => label === tabs.value);
    commands.replaceChildren(...groups.map(groupOf));
    fit();
  };
  const setHeight = (height) => {
    if (height !== "tabs") state.from = height;
    state.height = height;
    ribbon.dataset.height = height;
    ribbon.toggleAttribute("data-shown", false);
    ribbon.classList.toggle("one-line", state.from === "line");
    const toggle = ribbon.querySelector(".toggle cuttle-button");
    toggle.innerHTML = icon(height === "tabs" ? "down" : "up");
    const label = height === "tabs" ? "Keep the commands open" : "Hide the commands";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    fit();
  };

  tabs.addEventListener("change", showTab);
  tabs.addEventListener("click", ({ target }) => {
    if (state.height !== "tabs" || !target.closest("cuttle-tab")) return;
    ribbon.toggleAttribute("data-shown", true);
    fit();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!event.composedPath().includes(ribbon)) ribbon.toggleAttribute("data-shown", false);
  });
  ribbon.addEventListener("keydown", (event) => {
    if (event.key === "Escape") ribbon.toggleAttribute("data-shown", false);
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const all = [...commands.querySelectorAll("button, cuttle-select")].filter((one) =>
      one.checkVisibility(),
    );
    const at = all.indexOf(event.target);
    if (!step || at < 0) return;
    all.at((at + step) % all.length)?.focus();
    event.preventDefault();
  });
  commands.addEventListener("click", ({ target }) => {
    const one = target.closest("[aria-pressed]");
    if (!one) return;
    const samples = one.closest(".samples");
    if (samples) for (const other of samples.children) other.ariaPressed = String(other === one);
    else one.ariaPressed = String(one.ariaPressed !== "true");
  });
  const chart = page.querySelector("button");
  chart.addEventListener("click", () => {
    const on = chart.ariaPressed !== "true";
    chart.ariaPressed = String(on);
    tabs.querySelector(".context").hidden = !on;
    // It shows that there is more, and does not take the reader away from their tab.
    if (!on && tabs.value === "Chart") {
      tabs.value = "Home";
      showTab();
    }
  });

  showTab();
  const heights = choice(
    "Height",
    { full: "Full", line: "One line", tabs: "Only tabs" },
    query.get("height") ?? "full",
    setHeight,
  );
  ribbon.querySelector(".toggle").addEventListener("click", () => {
    const height = state.height === "tabs" ? state.from : "tabs";
    heights.value = height;
    setHeight(height);
  });
  options.append(
    heights,
    choice("Title", { 1: "Tabs on top", 2: "Title above" }, query.get("rows") ?? "1", (rows) => {
      ribbon.dataset.rows = rows;
      for (const one of ribbon.querySelectorAll(".in-tabs")) one.hidden = rows === "2";
    }),
    choice(
      "Width",
      { 1230: "Wide", 820: "Tablet", 560: "Narrow", 390: "Phone" },
      query.get("width") ?? "1230",
      (width) => {
        box.style.width = `${width}px`;
      },
    ),
  );
  new ResizeObserver(fit).observe(box);
  addEventListener("draft-theme", () => setTimeout(fit, 50));
};
