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
  title: "Data grid",
  category: "Content",
  text: "A table for many rows. It is being built: sorting, filters, choosing rows and a toolbar come next.",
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
      title: "Components in cells and headers",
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
  class TeamHeader extends HTMLElement {
    set header({ title }) {
      this.textContent = "★ " + title;
    }
  }
  customElements.define("my-status-cell", StatusCell);
  customElements.define("my-mail-cell", MailCell);
  customElements.define("my-team-header", TeamHeader);

  const grid = document.querySelector("cuttle-data-grid");
  grid.cellWidgets = { status: "my-status-cell", mail: "my-mail-cell" };
  grid.headerWidgets = { team: "my-team-header" };
  grid.uiSchema = {
    id: { hide: true },
    seen: { hide: true },
    active: { cell: "status" },
    team: { header: "team" },
    mail: { derived: true, cell: "mail" },
  };
  grid.rows = ${PEOPLE};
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
