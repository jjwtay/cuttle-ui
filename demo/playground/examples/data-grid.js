/** The examples of the data grid. */

const GRID = (attributes = "") =>
  `<cuttle-data-grid label="People"${attributes} style="height: 280px"></cuttle-data-grid>`;
const PEOPLE = `[
    { id: 1, name: "Ada Hill", team: "Design", hours: 36.5, active: true, seen: 1798564362000 },
    { id: 2, name: "Bo Lind", team: "Sales", hours: 1204, active: false, seen: 1798477200000 },
    { id: 3, name: "Cleo Marsh", team: "Design", hours: 40, active: true, seen: 1796083200000 },
  ]`;

export const dataGrid = {
  name: "data-grid",
  tags: ["cuttle-grid-header"],
  title: "Data grid",
  category: "Data",
  text: "A table for many rows, that sorts, filters, saves and more.",
  examples: [
    {
      title: "Basic",
      text: "Every key of the data is a column. The arrow keys go from cell to cell.",
      code: `${GRID()}

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.rows = ${PEOPLE};
</script>`,
    },
    {
      title: "Settings of the columns",
      text: "uiSchema is plain JSON, so it can be saved. What runs code is in formatters.",
      code: `${GRID()}

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.formatters = {
    hours: (value) => value + " h",
    position: (value, { lat, lng }) => lat.toFixed(2) + "° N, " + lng.toFixed(2) + "° E",
  };
  grid.columnOrder = ["name", "position"];
  grid.uiSchema = {
    id: { width: 70 },
    name: { rowHeader: true },
    lat: { hide: true },
    lng: { hide: true },
    position: { derived: true, format: "position", width: 170 },
    hoursPerWeek: { title: "Hours", format: "hours" },
    seen: { type: "timestamp", format: "relative" },
    "address.city": {},
  };
  const seen = Date.now() - 5 * 60_000;
  grid.rows = [
    { id: 1, name: "Ada", lat: 59.91, lng: 10.75, hoursPerWeek: 36, seen, address: { city: "Oslo" } },
    { id: 2, name: "Bo", lat: 55.68, lng: 12.57, hoursPerWeek: 40, seen: seen - 9e7, address: { city: "Copenhagen" } },
  ];
</script>`,
    },
    {
      title: "With a JSON Schema",
      text: "schema says what the data is: titles, choices and types. uiSchema wins over it.",
      code: `${GRID(' time-zone="Europe/Oslo"')}

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.schema = {
    type: "object",
    properties: {
      code: { type: "string", title: "Order" },
      priority: { oneOf: [{ const: 1, title: "Low" }, { const: 3, title: "High" }] },
      share: { type: "number", description: "The part that has been delivered" },
      due: { type: "integer" },
    },
  };
  grid.uiSchema = {
    share: { format: "percent" },
    due: { type: "timestamp", unit: "seconds" },
  };
  grid.rows = [
    { code: "A-17", priority: 3, share: 0.25, due: 1798564362 },
    { code: "B-02", priority: 1, share: 1, due: 1796083200 },
  ];
</script>`,
    },
    {
      title: "Components in cells",
      text: "Enter goes into a cell, and Escape goes back. A widget is used again for other rows.",
      code: `${GRID()}

<script type="module">
  class StatusCell extends HTMLElement {
    set cell({ value, text }) {
      const badge = document.createElement("cuttle-badge");
      badge.setAttribute("intent", value ? "success" : "neutral");
      badge.textContent = value ? "Active" : "Away";
      this.replaceChildren(badge);
    }
  }
  class MailCell extends HTMLElement {
    set cell({ row }) {
      const button = document.createElement("cuttle-button");
      button.setAttribute("size", "small");
      button.textContent = "Mail";
      button.setAttribute("aria-label", "Mail " + row.name);
      this.replaceChildren(button);
    }
  }
  customElements.define("my-status-cell", StatusCell);
  customElements.define("my-mail-cell", MailCell);

  const grid = document.querySelector("cuttle-data-grid");
  grid.cellWidgets = { status: "my-status-cell", mail: "my-mail-cell" };
  grid.uiSchema = {
    id: { hide: true },
    seen: { hide: true },
    active: { cell: "status" },
    mail: { derived: true, cell: "mail" },
  };
  grid.rows = ${PEOPLE};
</script>`,
    },
    {
      title: "A header of your own for all columns",
      text: "default-header is the tag of a web component. This one has our own header in it, with a star in the slot start. So it still sorts and filters. The other slots are the title and end, for the filter.",
      code: `<cuttle-data-grid default-header="star-header" label="People" style="height: 280px"></cuttle-data-grid>

<script type="module">
  customElements.define("star-header", class extends HTMLElement {
    set header(header) {
      if (!this.firstChild)
        this.innerHTML = "<cuttle-grid-header><span slot='start'>★</span></cuttle-grid-header>";
      this.firstChild.header = header;
    }
  });

  document.querySelector("cuttle-data-grid").rows = ${PEOPLE};
</script>`,
    },
    {
      title: "Borders",
      text: "A data grid has lines around it and between all cells. With rows there are only lines between the rows, and with none there are none.",
      code: `${GRID(' borders="rows"')}

<script type="module">
  document.querySelector("cuttle-data-grid").rows = ${PEOPLE};
</script>`,
    },
    {
      title: "The look of one table",
      text: "Every piece is a part, so CSS can change one table and leave the others alone. Even and odd rows, chosen rows and each column have names of their own, such as cell-even and column-hours. Variables set the height of its rows and the room in its cells. Its colors are light, so it has the light color theme, also on a dark page.",
      code: `<style>
  #own { height: 280px; --cuttle-grid-row-height: 30px; --cuttle-grid-cell-padding: 10px; }
  #own::part(toolbar) { background: #14304f; color: white; font-weight: bold; }
  #own::part(header-row) { background: #dbe7f3; color: #14304f; }
  #own::part(cell) { border-right: 1px dotted #7d93ab; color: #1c2733; font-size: 13px; }
  #own::part(cell-odd) { background: white; }
  #own::part(cell-even) { background: #f0f5fa; }
  #own::part(cell column-hours) { color: #8a1c4a; font-family: monospace; }
</style>
<cuttle-data-grid id="own" data-cuttle-color="light" label="People" choose="several">
  <span slot="toolbar-start">People</span>
</cuttle-data-grid>

<script type="module">
  document.querySelector("cuttle-data-grid").rows = ${PEOPLE};
</script>`,
    },
    {
      title: "100,000 rows",
      text: "Only the rows in view are drawn.",
      code: `${GRID(' striped size="small"')}

<script type="module">
  const teams = ["Design", "Sales", "Support", "Research"];
  const grid = document.querySelector("cuttle-data-grid");
  grid.uiSchema = { seen: { type: "timestamp" } };
  grid.rows = Array.from({ length: 100_000 }, (_, index) => ({
    id: index + 1,
    name: "Person " + (index + 1),
    team: teams[index % 4],
    hours: (index * 7919) % 2000,
    seen: 1798564362000 - index * 3_600_000,
  }));
</script>`,
    },
    {
      title: "Pressing cells, rows and headers",
      text: "cuttle-click says which cell or header it was, with the entire row, and cuttle-dblclick the same for a double click. Enter in a cell counts too. Here a press on the header of the hours does not sort, because the page stops it.",
      code: `<cuttle-data-grid label="People" style="height: 280px"></cuttle-data-grid>
<p id="told" role="status">Press something</p>

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.rows = ${PEOPLE};
  const tell = (event) => {
    const { area, row, key, text } = event.detail;
    if (area === "header" && key === "hours") event.preventDefault();
    document.querySelector("#told").textContent =
      event.type + ": " + area + " " + key + (row ? ", " + text + ", in the row of " + row.name : "");
  };
  grid.addEventListener("cuttle-click", tell);
  grid.addEventListener("cuttle-dblclick", tell);
</script>`,
    },
    {
      title: "Sorting, and saving it",
      text: "Press a header, or Enter on it. With shift, it sorts by one more column. What the reader changes is in state, as JSON.",
      code: `${GRID()}
<pre id="saved"></pre>

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  const saved = document.querySelector("#saved");
  const priorities = ["low", "normal", "high"];
  grid.sortTypes = {
    priority: (a, b) => priorities.indexOf(a) - priorities.indexOf(b),
  };
  grid.uiSchema = { priority: { sort: "priority" }, note: { sort: false } };
  grid.rows = [
    { id: 1, task: "Item 10", priority: "low", note: "Cannot be sorted" },
    { id: 2, task: "Item 9", priority: "high", note: "" },
    { id: 3, task: "zoom", priority: "normal", note: "" },
    { id: 4, task: "Ask", priority: "high", note: "" },
  ];
  // Your app would load this from where it saved it.
  grid.state = { sort: { priority: -1, task: 1 } };
  saved.textContent = JSON.stringify(grid.state);
  grid.addEventListener("cuttle-state", ({ detail }) => {
    saved.textContent = JSON.stringify(detail.state);
  });
</script>`,
    },
    {
      title: "Toolbar and export",
      text: "toolbar is a list of names, with components of your own between ours, such as the switch. A page puts its own things in the slots toolbar-start and toolbar-end: here a title, and a button that adds a person.",
      code: `<cuttle-data-grid label="People" choose="several" style="height: 360px">
  <strong slot="toolbar-start">People</strong>
  <cuttle-button slot="toolbar-end" size="small">Add person</cuttle-button>
</cuttle-data-grid>

<script type="module">
  customElements.define("hours-switch", class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = "<cuttle-switch size='small'>Hours as days</cuttle-switch>";
      this.firstChild.addEventListener("change", ({ target }) => {
        const format = target.checked ? "days" : "number";
        this.grid.uiSchema = { ...this.grid.uiSchema, hours: { format } };
      });
    }
  });

  const grid = document.querySelector("cuttle-data-grid");
  grid.toolbar = ["count", "columns", "days", "export", "filters"];
  grid.toolbarWidgets = { days: "hours-switch" };
  grid.formatters = { days: (value) => (value / 8).toFixed(1) + " days" };
  grid.uiSchema = { seen: { type: "timestamp", format: "date" } };
  grid.state = { filters: { hours: { $gte: 10 } } };
  grid.rows = Array.from({ length: 200 }, (_, index) => ({
    id: index + 1,
    name: "Person " + (index + 1),
    team: ["Design", "Sales"][index % 2],
    hours: (index * 37) % 50,
    seen: 1798564362000 - index * 4e7,
  }));

  document.querySelector("cuttle-button").addEventListener("click", () => {
    const id = grid.rows.length + 1;
    const person = { id, name: "New person " + id, team: "Design", hours: 40, seen: Date.now() };
    // Another list, so that the grid sees it.
    grid.rows = [person, ...grid.rows];
  });
</script>`,
    },
    {
      title: "Pages",
      text: "With pageSizes the rows are on pages. Choosing all, the count and the export are about all pages.",
      code: `${GRID(' choose="several"')}

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.pageSizes = [10, 25, 50];
  grid.rows = Array.from({ length: 240 }, (_, index) => ({
    id: index + 1,
    name: "Person " + (index + 1),
    team: ["Design", "Sales"][index % 2],
  }));
</script>`,
    },
    {
      title: "Filters",
      text: "Each header has a button for its filter, and Alt with the arrow down opens it. What the reader has chosen is in state, as JSON.",
      code: `${GRID(' time-zone="Europe/Oslo"')}
<pre id="saved"></pre>

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.schema = {
    properties: {
      id: { type: "integer", minimum: 1 },
      team: { oneOf: [{ const: "d", title: "Design" }, { const: "s", title: "Sales" }] },
      skills: { type: "array", items: { type: "string" } },
      hours: { type: ["number", "null"] },
    },
  };
  grid.uiSchema = { id: { width: 80 }, seen: { type: "timestamp", format: "date" } };
  grid.state = { filters: { team: { $in: ["d"] } } };
  grid.rows = Array.from({ length: 60 }, (_, index) => ({
    id: index + 1,
    name: ["Ada", "Bo", "Cleo", "Dan"][index % 4] + " " + (index + 1),
    team: index % 3 ? "d" : "s",
    skills: ["Drawing", "Writing", "Selling"].filter((_, at) => (index >> at) % 2),
    hours: index % 7 ? (index * 37) % 50 : null,
    active: index % 2 === 0,
    seen: 1798564362000 - index * 4e7,
  }));

  const show = () => {
    document.querySelector("#saved").textContent = JSON.stringify(grid.state.filters ?? {});
  };
  grid.addEventListener("cuttle-state", show);
  show();
</script>`,
    },
    {
      title: "Loading rows as you scroll",
      text: "For more rows than a page can load at once. The grid only asks for the rows in view, with cuttle-load, and your server sorts and filters. Here a part of the script stands in for that server. Scroll far to see rows arrive, sort, or go offline to see an error.",
      code: `<cuttle-data-grid server label="Orders" style="height: 320px">
  <cuttle-switch slot="toolbar-end" id="offline" size="small">Offline</cuttle-switch>
</cuttle-data-grid>

<script type="module">
  // This stands in for your server.
  const orders = Array.from({ length: 5000 }, (_, index) => ({
    id: index + 1,
    customer: ["Ada", "Bo", "Cleo", "Dan"][(index * 7) % 4] + " " + ((index * 37) % 900),
    amount: (index * 7919) % 2000,
  }));
  const getOrders = async ({ first, last, sort, signal }) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    signal.throwIfAborted();
    if (document.querySelector("#offline").checked) throw new Error("No connection");
    const rows = orders.toSorted((a, b) => {
      for (const [key, direction] of Object.entries(sort))
        if (a[key] !== b[key]) return a[key] < b[key] ? -direction : direction;
      return a.id - b.id;
    });
    return { rows: rows.slice(first, last + 1), total: rows.length };
  };

  const grid = document.querySelector("cuttle-data-grid");
  grid.toolbar = ["count"];
  grid.uiSchema = { id: { filter: false }, customer: { filter: false }, amount: { filter: false } };
  grid.addEventListener("cuttle-load", async ({ detail }) => {
    try {
      const { rows, total } = await getOrders(detail);
      detail.show(rows, total);
    } catch (error) {
      // The grid stops what it no longer needs. That is not an error.
      if (!detail.signal.aborted) grid.error = error.message;
    }
  });
</script>`,
    },
    {
      title: "A position in several ways",
      text: "One column shows lat and lng. The control in the toolbar changes how it is written, and it sorts from south to north. Turn on Lat in the menu to filter by it.",
      code: `${GRID()}

<script type="module">
  customElements.define("position-format", class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = "<cuttle-toggle-group size='small' label='Position' value='degrees'><cuttle-toggle value='degrees'>Degrees</cuttle-toggle><cuttle-toggle value='minutes'>Minutes</cuttle-toggle></cuttle-toggle-group>";
      this.firstChild.addEventListener("change", ({ target }) => {
        const { uiSchema } = this.grid;
        const position = { ...uiSchema.position, format: target.value };
        this.grid.uiSchema = { ...uiSchema, position };
      });
    }
  });

  const minutes = (value, [plus, minus]) => {
    const size = Math.abs(value);
    return Math.floor(size) + "° " + ((size % 1) * 60).toFixed(1) + "′ " + (value < 0 ? minus : plus);
  };
  const grid = document.querySelector("cuttle-data-grid");
  grid.toolbar = ["position", "columns"];
  grid.toolbarWidgets = { position: "position-format" };
  grid.formatters = {
    degrees: (value, { lat, lng }) => lat.toFixed(4) + ", " + lng.toFixed(4),
    minutes: (value, { lat, lng }) => minutes(lat, "NS") + ", " + minutes(lng, "EW"),
  };
  grid.sortTypes = { position: (a, b, rowA, rowB) => rowA.lat - rowB.lat };
  grid.uiSchema = {
    id: { hide: true },
    lat: { hide: true },
    lng: { hide: true },
    position: { derived: true, format: "degrees", sort: "position", width: 260 },
  };
  grid.rows = [
    { id: 1, city: "Oslo", lat: 59.9139, lng: 10.7522 },
    { id: 2, city: "Lima", lat: -12.0464, lng: -77.0428 },
    { id: 3, city: "Nairobi", lat: -1.2921, lng: 36.8219 },
    { id: 4, city: "Osaka", lat: 34.6937, lng: 135.5023 },
  ];
</script>`,
    },
    {
      title: "Conditions and menus of your own",
      text: "filterTypes says what can be asked, and filterMenus how the menu looks. This menu for a position filters two other columns.",
      code: `${GRID()}

<script type="module">
  import { escapePattern, filterTypes } from "cuttle-ui/data-grid.js";

  customElements.define("north-menu", class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = "<cuttle-button size='small'>North</cuttle-button> <cuttle-button size='small'>All</cuttle-button>";
      const [north, all] = this.children;
      north.addEventListener("click", () => this.set({ $gte: 58 }));
      all.addEventListener("click", () => this.set(undefined));
    }
    set(lat) {
      this.filter.setFilters({ lat });
      this.filter.close();
    }
  });

  const grid = document.querySelector("cuttle-data-grid");
  grid.filterMenus = { north: "north-menu" };
  grid.filterTypes = {
    email: {
      operators: {
        domain: {
          label: "Has the domain",
          query: ([text]) => ({ $regex: "@" + escapePattern(text) + "$" }),
        },
        ...filterTypes.string.operators,
      },
    },
  };
  grid.formatters = {
    position: (value, { lat, lng }) => lat.toFixed(1) + "° N, " + lng.toFixed(1) + "° E",
  };
  grid.uiSchema = {
    id: { hide: true },
    email: { filter: "email" },
    lat: { hide: true },
    lng: { hide: true },
    position: { derived: true, format: "position", filterMenu: "north" },
  };
  grid.rows = [
    { id: 1, name: "Ada", email: "ada@example.com", lat: 59.91, lng: 10.75 },
    { id: 2, name: "Bo", email: "bo@example.org", lat: 55.68, lng: 12.57 },
    { id: 3, name: "Cleo", email: "cleo@example.com", lat: 60.39, lng: 5.32 },
  ];
</script>`,
    },
    {
      title: "The order of the columns",
      text: "Drag a header to another place. On a touch screen, hold it for a moment first. With the keyboard: Alt, Shift and an arrow on the header. Or open Columns, and drag a row there, or use its arrows. The page hears all of it with cuttle-reorder, and keeps every order in a list of its own. Undo and Team first set columnOrder, and the grid follows: the page always has the last word.",
      code: `${GRID()}
<cuttle-button id="undo" size="small" disabled>Undo</cuttle-button>
<cuttle-button id="team" size="small" variant="outline">Team first</cuttle-button>
<pre id="order"></pre>

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  const [undo, team] = ["#undo", "#team"].map((id) => document.querySelector(id));
  // Every order until now. The last one is what the grid shows.
  const orders = [["id", "name", "team", "hours", "active", "seen"]];

  const show = () => {
    document.querySelector("#order").textContent = orders.at(-1).join(", ");
    undo.disabled = orders.length === 1;
  };
  grid.addEventListener("cuttle-reorder", ({ detail }) => {
    orders.push(detail.columnOrder);
    show();
  });
  undo.addEventListener("click", () => {
    orders.pop();
    grid.columnOrder = orders.at(-1);
    show();
  });
  team.addEventListener("click", () => {
    orders.push(["team", ...orders.at(-1).filter((key) => key !== "team")]);
    grid.columnOrder = orders.at(-1);
    show();
  });

  grid.toolbar = ["columns"];
  grid.columnOrder = orders[0];
  grid.rows = ${PEOPLE};
  show();
</script>`,
    },
    {
      title: "Widths, and columns that stay in view",
      text: "Drag the edge of a header, or press it, move and press again. With the keyboard: Alt and an arrow on the header. To keep a column in view, open Columns and press the pin beside it: once for the start, again for the end, and again to let it go. Name and Total start that way, because the app says so. To move a column, drag its header, or its row in that menu, or use the arrows there. The list has the order of the grid, with a line between the columns that stay in view and the others, and a column only moves between its own lines.",
      code: `${GRID(' choose="several" striped')}
<cuttle-switch id="team" checked>Team</cuttle-switch>
<pre id="saved">{}</pre>

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  const months = ["jan", "feb", "mar", "apr", "may", "jun"];
  grid.toolbar = ["columns"];
  grid.uiSchema = {
    name: { pinned: "start", width: 130, rowHeader: true },
    total: { derived: true, pinned: "end", width: 90, format: "total" },
    id: { hide: true },
  };
  grid.formatters = {
    total: (value, row) => String(months.reduce((sum, month) => sum + row[month], 0)),
  };
  grid.rows = Array.from({ length: 30 }, (_, index) => ({
    id: index,
    name: "Person " + (index + 1),
    team: ["Design", "Sales"][index % 2],
    ...Object.fromEntries(months.map((month, at) => [month, (index * 37 + at * 11) % 90])),
  }));

  const show = () => {
    document.querySelector("#saved").textContent = JSON.stringify(grid.state);
  };
  grid.addEventListener("cuttle-state", show);
  document.querySelector("#team").addEventListener("change", ({ target }) => {
    grid.state = { ...grid.state, visible: { team: target.checked } };
    show();
  });
</script>`,
    },
    {
      title: "Choosing several rows",
      text: "Press a row or its checkbox, and with shift all from the last one. Dragging over text still selects it. The one in the header is for all rows. With the keyboard: space, shift with space, and Ctrl + A.",
      code: `${GRID(' choose="several"')}
<p id="chosen">2 chosen</p>

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.uiSchema = { name: { rowHeader: true }, seen: { type: "timestamp", format: "date" } };
  grid.rows = ${PEOPLE};
  grid.values = [1, 3];
  grid.addEventListener("change", () => {
    document.querySelector("#chosen").textContent = grid.values.length + " chosen";
  });
</script>`,
    },
    {
      title: "A column of your own to choose rows",
      text: "The checkboxes are a column with the key $choose. It can be at the end, have another width, or be hidden: pressing a row still chooses it. A component of your own only shows what is chosen. The grid does the rest, also for the keyboard and a screen reader.",
      code: `<cuttle-data-grid label="People" choose="several" style="height: 280px"></cuttle-data-grid>

<script type="module">
  customElements.define("my-star", class extends HTMLElement {
    set choice({ checked }) {
      this.textContent = checked ? "★" : "☆";
      this.style.fontSize = "1.5em";
      this.style.opacity = checked === "mixed" ? 0.5 : 1;
    }
  });
  const grid = document.querySelector("cuttle-data-grid");
  grid.cellWidgets = { star: "my-star" };
  grid.headerWidgets = { star: "my-star" };
  grid.uiSchema = {
    $choose: { pinned: "end", width: 64, cell: "star", header: "star" },
    seen: { type: "timestamp", format: "date" },
  };
  grid.rows = ${PEOPLE};
  grid.values = [1];
</script>`,
    },
    {
      title: "Choosing one row",
      code: `${GRID(' choose="one"')}

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.uiSchema = { id: { hide: true }, seen: { hide: true } };
  grid.rows = ${PEOPLE};
  grid.values = [2];
</script>`,
    },
    {
      title: "Without rows",
      code: `<cuttle-data-grid label="People" style="height: 200px">
  <span slot="empty">Nobody here yet. <a href="#add">Add someone</a></span>
</cuttle-data-grid>

<script type="module">
  document.querySelector("cuttle-data-grid").uiSchema = { name: {}, team: {}, hours: {} };
</script>`,
    },
  ],
};
