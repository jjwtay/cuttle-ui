/** Data grids to look at: usual ones, and with everything that opens in one. */

export const GRID: string = `<cuttle-data-grid label="People" striped style="height: 200px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid"), {
      rows: [{ id: 1, name: "Ada", age: 36 }, { id: 2, name: "Bo", age: 41 }],
      schema: { properties: { age: { type: "integer", description: "In years" } } },
      uiSchema: { name: { rowHeader: true } },
    });
  </script>
  <cuttle-data-grid label="Nobody" style="height: 200px"></cuttle-data-grid>`;

export const CHOICE: string = `<cuttle-data-grid label="Tasks" choose="several" style="height: 200px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid[choose]"), {
      rows: [{ id: 1, name: "Ada", age: 36 }, { id: 2, name: "Bo", age: 41 }, { name: "Cy", age: 2 }],
      values: [1],
      state: { sort: { name: 1, age: -1 }, filters: { id: { $ne: 99 } } },
      uiSchema: { id: { pinned: "start", width: 80 } },
    });
  </script>`;

export const FILTER: string = `<cuttle-data-grid label="Tasks" style="height: 200px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid"), {
      rows: [{ name: "Ada", age: 36 }, { name: "Bo", age: null }],
      state: { filters: { age: { $gte: 1, $lte: 40 } } },
    });
  </script>`;

const TOOLBAR = (
  tool: string,
): string => `<cuttle-data-grid label="Tasks" choose="several" style="height: 300px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid"), {
      rows: [{ id: 1, name: "Ada", age: 36 }, { id: 2, name: "Bo", age: 7 }, { id: 3, name: "Cy", age: 9 }],
      toolbar: ["count", "columns", "export", "filters"],
      pageSizes: [2, 10],
      values: [1],
      state: { visible: { age: false }, filters: { age: { $gte: 1 }, id: { $lt: 9 } } },
    });
    document.documentElement.dataset.tool = "${tool}";
  </script>`;

export const SERVER: string = `<cuttle-data-grid server error="No connection" label="Tasks" choose="several" style="height: 300px"></cuttle-data-grid>
  <script>
    Object.assign(document.querySelector("cuttle-data-grid"), { rows: [{ id: 1, name: "Ada" }], total: 9 });
  </script>`;

export const COLUMNS: string = TOOLBAR("columns");
export const EXPORT: string = TOOLBAR("export");
