/** Data trees to look at: with rows of an app, a form, pages with rows that are still to come, and checkboxes. */

export const DATA_TREE: string = `<cuttle-data-tree label="Layers" value="harbor" guides></cuttle-data-tree>
  <script>
    customElements.define("my-row", class extends HTMLElement {
      set row({ name }) {
        this.innerHTML = '<b>' + name + '</b> <small>here</small>';
      }
    });
    customElements.define("my-form", class extends HTMLElement {
      set row({ width }) {
        this.innerHTML ||= '<cuttle-text-field label="Title"></cuttle-text-field><cuttle-slider label="Width"></cuttle-slider>';
      }
    });
    Object.assign(document.querySelector("cuttle-data-tree"), {
      rowWidgets: { pin: "my-row" },
      editWidgets: { area: "my-form" },
      pageSize: 4,
      openRows: ["places", "zone", "many"],
      data: [
        { id: "places", name: "Places", children: [{ id: "harbor", name: "Harbor", kind: "pin" }, { id: "pier", name: "Pier" }] },
        { id: "zone", name: "Zone", kind: "area" },
        { id: "closed", name: "Closed", children: [{ id: "in", name: "In it" }] },
        { id: "many", name: "Many", total: 9, children: [{ id: "one", name: "One" }, { id: "two", name: "Two" }] },
      ],
    });
  </script>`;

/** The rows can go to another place. Calls `showMenu()` of `#moves` to open the menu of one. */
export const MOVING_DATA_TREE: string = `<cuttle-data-tree id="moves" label="Order" movable></cuttle-data-tree>
  <script>
    Object.assign(document.querySelector("#moves"), {
      openRows: ["north"],
      menuItems: ({ id }) => {
        const item = document.createElement("cuttle-menu-item");
        Object.assign(item, { value: "rename", textContent: "Rename" });
        return id === "pier" ? [item] : [];
      },
      data: [
        { id: "north", name: "North", children: [{ id: "pier", name: "Pier" }, { id: "quay", name: "Quay" }] },
        { id: "south", name: "South", children: [] },
      ],
    });
  </script>`;

/** One is checked, one is half checked, one is disabled, and one is a row of the app with an eye. */
export const CHECKED_DATA_TREE: string = `<style>my-eye { display: flex; gap: 8px }</style>
  <cuttle-data-tree id="checks" label="Shown" multiple guides></cuttle-data-tree>
  <script>
    customElements.define("my-eye", class extends HTMLElement {
      set info({ checked, choose }) {
        this.innerHTML = '<button tabindex="-1" aria-hidden="true">' + (checked ? "+" : "-") + '</button><span>' + this.row.name + '</span>';
        this.firstChild.onclick = choose;
      }
    });
    Object.assign(document.querySelector("#checks"), {
      rowWidgets: { eye: "my-eye" },
      openRows: ["roads", "far"],
      checked: ["main", "water", "off"],
      data: [
        { id: "roads", name: "Roads", children: [{ id: "main", name: "Main roads" }, { id: "paths", name: "Paths" }] },
        { id: "water", name: "Water", kind: "eye" },
        { id: "off", name: "Off", disabled: true },
        { id: "far", name: "Far", total: 2 },
      ],
    });
  </script>`;
