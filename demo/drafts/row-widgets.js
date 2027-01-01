/** Components of the app, which draw the rows. The tree gives them the data in `row`. */
import "cuttle-ui/badge.js";

const make = (tag, className, text = "") =>
  Object.assign(document.createElement(tag), { className, textContent: text });
const whole = (value) => value.toLocaleString("en");

class RowWidget extends HTMLElement {
  #row;
  get row() {
    return this.#row;
  }
  set row(row) {
    this.#row = row;
    this.replaceChildren(...this.parts(row));
  }
}
customElements.define(
  "my-folder-row",
  class extends RowWidget {
    parts({ name, children }) {
      return [
        make("span", "folder-icon"),
        make("b", "", name),
        make("small", "", whole(children.length)),
      ];
    }
  },
);
customElements.define(
  "my-pin-row",
  class extends RowWidget {
    parts({ name, color, x, y }) {
      const dot = make("span", "dot");
      dot.style.background = color;
      const where = `${(60 - y * 10).toFixed(2)}, ${(x * 20).toFixed(2)}`;
      return [dot, make("span", "name", name), make("small", "", where)];
    }
  },
);
customElements.define(
  "my-area-row",
  class extends RowWidget {
    parts({ name, color }) {
      const box = make("span", "swatch");
      box.style.background = color;
      return [box, make("span", "name", name)];
    }
  },
);
/** This one fetches what it shows by itself. The tree knows nothing about it. */
customElements.define(
  "my-feed-row",
  class extends RowWidget {
    #isFetched = false;
    #badge = Object.assign(document.createElement("cuttle-badge"), {
      size: "small",
      variant: "soft",
    });
    parts({ name, total }) {
      if (!this.#isFetched) {
        this.#badge.textContent = "connecting…";
        setTimeout(() => {
          this.#isFetched = true;
          this.#badge.intent = "success";
          this.#badge.textContent = "online";
        }, 1500);
      }
      return [make("b", "", name), make("small", "", whole(total)), this.#badge];
    }
  },
);

/** The other way: one function for all rows. It gives an element, or only a text. */
export const renderRow = ({ kind, name, color, children, total }) => {
  if (kind === "folder" || kind === "feed") return `${name} (${whole(total ?? children.length)})`;
  const row = make("span", "plain-row", name);
  row.style.borderColor = color;
  return row;
};
