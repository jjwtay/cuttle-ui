/** One color of the form: the color picker of the browser, and a field for its code. */
import { toHex } from "./read.js";

/** Makes the field. `changed` gets the new color. */
export const makeColorField = (label, changed) => {
  const element = document.createElement("div");
  element.className = "color-field";
  const picker = document.createElement("input");
  picker.type = "color";
  picker.setAttribute("aria-label", `Pick: ${label}`);
  const code = document.createElement("cuttle-text-field");
  code.size = "small";
  code.label = label;
  element.append(picker, code);

  picker.addEventListener("input", () => {
    code.error = "";
    changed(picker.value);
  });
  code.addEventListener("change", () => {
    const color = toHex(code.value.trim());
    code.error = color ? "" : "Not a color, such as #1d4ed8";
    if (color) changed(color);
  });
  return {
    element,
    /** Shows a color. What is being typed stays. */
    show(color) {
      picker.value = color;
      if (code.error) return;
      code.value = color;
    },
    clear() {
      code.error = "";
    },
  };
};
