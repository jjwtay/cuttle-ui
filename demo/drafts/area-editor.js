/**
 * A component of the app: the form under the row of an area. The tree only opens it, and gives it
 * the data in `row`. It sends `my-edit` to the app, which changes the data.
 */
import "cuttle-ui/color-picker.js";
import "cuttle-ui/slider.js";

/** How many kilometers the map is high. */
const HEIGHT = 20;
const toKilometers = (r) => Math.round(r * HEIGHT * 10) / 10;

class AreaEditor extends HTMLElement {
  #row;
  #color = Object.assign(document.createElement("cuttle-color-picker"), {
    label: "Color",
    size: "small",
  });
  #radius = Object.assign(document.createElement("cuttle-slider"), {
    label: "Radius",
    size: "small",
    unit: " km",
    min: 0.5,
    max: 8,
    step: 0.1,
    showValue: true,
  });

  constructor() {
    super();
    this.#watch(this.#color, () => ({ color: this.#color.value }));
    this.#watch(this.#radius, () => ({ r: this.#radius.value / HEIGHT }));
  }
  connectedCallback() {
    this.role = "group";
    if (!this.#color.isConnected) this.append(this.#color, this.#radius);
  }
  /** Comes again after every change. The fields stay, so the reader can go on. */
  set row(row) {
    this.#row = row;
    this.ariaLabel = row.name;
    if (this.#color.value !== row.color) this.#color.value = row.color;
    if (this.#radius.value !== toKilometers(row.r)) this.#radius.value = toKilometers(row.r);
  }
  get row() {
    return this.#row;
  }
  focus(options) {
    this.#color.focus(options);
  }

  /** `input` comes while the reader drags, and `change` when they let go. */
  #watch(field, changes) {
    for (const type of ["input", "change"])
      field.addEventListener(type, (event) => {
        // The tree has a `change` too, for its checkboxes.
        event.stopPropagation();
        // A color that is not finished yet.
        if (field.value === "") return;
        const detail = { id: this.#row.id, changes: changes(), isDone: type === "change" };
        this.dispatchEvent(new CustomEvent("my-edit", { bubbles: true, detail }));
      });
  }
}
customElements.define("my-area-editor", AreaEditor);
