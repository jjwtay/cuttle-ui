/** The examples of the ribbon. */
import { SHAPES } from "./shared.js";

const PATHS = {
  ...SHAPES,
  paste: "M8 5H5v16h14V5h-3M8 3h8v4H8zM8 12h8M8 16h5",
  cut: "M7 16a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5M17 16a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5M8.5 16.5 17 3M15.5 16.5 7 3",
  brush: "M5 4h14v5H5zM12 9v4M10.5 13h3v7h-3z",
  text: "M5 6V4h14v2M12 4v16M9 20h6",
  bold: "M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z",
  italic: "M10 5h7M7 19h7M14 5l-4 14",
  underline: "M7 4v7a5 5 0 0 0 10 0V4M6 20h12",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  refresh: "M20 11a8 8 0 0 0-14-4.5L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14 4.5l2-2M20 20v-4.5h-4.5",
  import: "M12 3v11M8 10l4 4 4-4M5 15v5h14v-5",
  filter: "M4 5h16l-6 8v6l-4-2v-4z",
  sort: "M7 4v16M4 17l3 3 3-3M13 6h8M13 12h6M13 18h4",
  group: "M4 5h16M8 10h12M8 15h12M4 20h16",
  table: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14",
  palette:
    "M12 3a9 9 0 0 0 0 18c2 0 1.5-2 1-3s0-2.5 2-2.5h3c2 0 3-1.5 3-3.5a9 9 0 0 0-9-9M8 11h.01M12 7.5h.01M16 10.5h.01",
  pointer: "M6 3l12 9-5.5 1L10 19z",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  chart: "M4 4v16h16M8 16v-4M12 16V8M16 16v-6",
  line: "M4 4v16h16M7 15l4-5 3 3 5-7",
  pie: "M12 3v9h9A9 9 0 1 1 12 3M15 3.5A9 9 0 0 1 20.5 9H15z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  save: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  undo: "M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H9",
  redo: "M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h5",
};
const icon = (name, slot = "start") =>
  `<svg${slot && ` slot="${slot}"`} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="${PATHS[name]}" /></svg>`;

const item = (name, label, more = "") =>
  `<cuttle-ribbon-item${more && ` ${more}`}>${icon(name)}${label}</cuttle-ribbon-item>`;
/** A command with only an icon. */
const only = (name, label, more = "") =>
  `<cuttle-ribbon-item aria-label="${label}"${more && ` ${more}`}>${icon(name)}</cuttle-ribbon-item>`;
const menu = (trigger, ...items) => `<cuttle-menu>
        ${trigger}
        ${items.map((one) => `<cuttle-menu-item>${one}</cuttle-menu-item>`).join("")}
      </cuttle-menu>`;
const group = (
  name,
  label,
  items,
  more = "",
) => `<cuttle-ribbon-group label="${label}"${more && ` ${more}`}>
      ${icon(name, "icon")}
      ${items.join("\n      ")}
    </cuttle-ribbon-group>`;

const CLIPBOARD = group("paste", "Clipboard", [
  menu(item("paste", "Paste", 'slot="trigger" large'), "Paste as text", "Paste as a picture"),
  item("cut", "Cut", 'description="Ctrl + X"'),
  item("copy", "Copy", 'description="Ctrl + C"'),
  item("brush", "Copy the format"),
]);
const TEXT = group(
  "text",
  "Text",
  [
    `<div>
        <cuttle-select aria-label="Font" value="a" style="width: 116px"><cuttle-option value="a">Inter</cuttle-option><cuttle-option value="b">Georgia</cuttle-option></cuttle-select>
        <cuttle-select aria-label="Size" value="14" style="width: 78px"><cuttle-option value="12">12</cuttle-option><cuttle-option value="14">14</cuttle-option></cuttle-select>
      </div>`,
    `<div>
        ${only("bold", "Bold", "active")}
        ${only("italic", "Italic")}
        ${only("underline", "Underline")}
        ${only("left", "To the left", "active")}
        ${only("center", "In the middle")}
        ${only("list", "List")}
      </div>`,
  ],
  'more-label="All about the text"',
);
const DATA = group("table", "Data", [
  item("refresh", "Refresh", "large"),
  menu(item("import", "Import", 'slot="trigger" large'), "From a file", "From a server"),
  item("filter", "Filter", "active"),
  item("sort", "Sort"),
  menu(item("group", "Group", 'slot="trigger"'), "By station", "By day"),
]);
const FIND = group("search", "Find", [
  item("search", "Find"),
  menu(item("pointer", "Choose", 'slot="trigger"'), "Everything", "Nothing"),
  item("bell", "Alerts"),
]);
const tab = (
  value,
  label,
  groups,
  more = "",
) => `<cuttle-ribbon-tab value="${value}" label="${label}"${more && ` ${more}`}>
    ${groups.join("\n    ")}
  </cuttle-ribbon-tab>`;
const HOME = tab("home", "Home", [CLIPBOARD, TEXT, DATA, FIND]);
const INSERT = tab("insert", "Insert", [
  group("table", "Tables", [item("table", "Table", "large")]),
  group("chart", "Charts", [
    item("chart", "Chart", "large"),
    item("line", "Line"),
    item("pie", "Pie"),
    item("grid", "Heat map"),
  ]),
]);
const FILE = `<cuttle-menu slot="start">
    <cuttle-button slot="trigger" intent="primary">File</cuttle-button>
    <cuttle-menu-item>New</cuttle-menu-item><cuttle-menu-item>Open</cuttle-menu-item>
  </cuttle-menu>`;
const quick = (name, label) =>
  `<cuttle-button slot="quick" variant="text" icon-only aria-label="${label}">${icon(name, "")}</cuttle-button>`;
const TITLE = `<span slot="title">Station report</span>
  ${quick("save", "Save")}
  ${quick("undo", "Undo")}
  ${quick("redo", "Redo")}
  <cuttle-button slot="end" intent="primary">Share</cuttle-button>`;
/** What is on makes a command look pressed. The page decides that. */
const SWITCHES = `<script type="module">
  document.querySelector("cuttle-ribbon").addEventListener("click", ({ target }) => {
    const item = target.closest("cuttle-ribbon-item[aria-label], cuttle-ribbon-item[active]");
    if (item) item.active = !item.active;
  });
</script>`;
const NO_ROOM = `<style>
  body { margin: 0; }
</style>

`;

export const ribbon = {
  name: "ribbon",
  tags: ["cuttle-ribbon-tab", "cuttle-ribbon-group", "cuttle-ribbon-item"],
  title: "Ribbon",
  category: "Navigation",
  text: "Tabs with groups of commands under them, for an app with many. It takes the place of the app bar.",
  examples: [
    {
      title: "Basic",
      text: "Make the window narrower: the groups at the end lose their texts first, and then become one button. A command with a menu is the trigger of that menu. The buttons in the ribbon are extra small by themselves.",
      wide: true,
      height: 330,
      code: `${NO_ROOM}<cuttle-ribbon label="Station report">
  ${FILE}
  ${TITLE}

  ${HOME}
  ${INSERT}
</cuttle-ribbon>

${SWITCHES}`,
    },
    {
      title: "One line",
      text: "With layout line, small commands are icons with a tooltip, and large ones keep their text.",
      wide: true,
      height: 260,
      code: `${NO_ROOM}<cuttle-ribbon label="Station report" layout="line">
  ${FILE}
  ${TITLE}

  ${HOME}
  ${INSERT}
</cuttle-ribbon>`,
    },
    {
      title: "Only the tabs",
      text: "With layout tabs, a press on a tab shows its commands over the page. The reader goes there and back with the button at the end, by pressing a tab twice, or with ctrl and F1. Your page can save what they chose.",
      wide: true,
      height: 260,
      code: `<style>
  body { margin: 0; }
  main { padding: 16px; }
</style>

<cuttle-ribbon label="Station report" layout="tabs">
  ${FILE}
  ${TITLE}

  ${HOME}
  ${INSERT}
</cuttle-ribbon>
<main>The layout is <output>tabs</output>.</main>

<script type="module">
  document.querySelector("cuttle-ribbon").addEventListener("cuttle-layout", ({ detail }) => {
    document.querySelector("output").textContent = detail.layout;
  });
</script>`,
    },
    {
      title: "The title above the tabs",
      text: "It has a row of its own then, with the buttons beside it.",
      wide: true,
      height: 330,
      code: `${NO_ROOM}<cuttle-ribbon label="Station report" title-above>
  ${FILE}
  ${TITLE}

  ${HOME}
  ${INSERT}
</cuttle-ribbon>`,
    },
    {
      title: "A tab for what is chosen",
      text: "It comes when there is something to do with it, and has a color of its own. The reader stays in the tab where they are. The button in the corner of a group opens more. A group with keep is the last to get smaller.",
      wide: true,
      height: 400,
      code: `<style>
  body { margin: 0; }
  main { display: grid; padding: 32px; place-items: center; }
</style>

<cuttle-ribbon label="Station report">
  ${tab("home", "Home", [CLIPBOARD, FIND])}
  ${tab(
    "chart",
    "Chart",
    [
      group("chart", "Kind", [
        item("chart", "Bars", "large active"),
        item("line", "Line", "large"),
        item("pie", "Pie", "large"),
      ]),
      group(
        "list",
        "Parts",
        [item("text", "Title", "active"), item("list", "Legend", "active"), item("grid", "Lines")],
        'keep more-label="All parts"',
      ),
    ],
    "context hidden",
  )}
</cuttle-ribbon>
<main><cuttle-button id="choose" size="large">Choose the chart</cuttle-button></main>
<cuttle-dialog closable><span slot="title">All parts</span>Your app shows them here.</cuttle-dialog>

<script type="module">
  const button = document.querySelector("#choose");
  const chart = document.querySelector('[value="chart"]');
  button.addEventListener("click", () => {
    chart.hidden = !chart.hidden;
    button.active = !chart.hidden;
  });
  document.querySelector("[more-label]").addEventListener("cuttle-more", () => {
    document.querySelector("cuttle-dialog").open = true;
  });
</script>`,
    },
  ],
};
