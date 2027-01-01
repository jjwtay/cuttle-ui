/** Data trees to look at: with rows of an app, and a form under one of them. */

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
      openRows: ["places", "zone"],
      data: [
        { id: "places", name: "Places", children: [{ id: "harbor", name: "Harbor", kind: "pin" }, { id: "pier", name: "Pier" }] },
        { id: "zone", name: "Zone", kind: "area" },
        { id: "closed", name: "Closed", children: [{ id: "in", name: "In it" }] },
      ],
    });
  </script>`;
