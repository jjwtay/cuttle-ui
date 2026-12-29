/** The message of the browser, in its own language, for a value that is missing. */
import type { Problem } from "./form-control.js";

/** What is wrong when a value is required and there is none. */
export const missing = (type: "checkbox" | "radio" | "select" | "file" | "text"): Problem => {
  const element = document.createElement(type === "select" ? "select" : "input");
  if (element instanceof HTMLInputElement) element.type = type;
  if (type === "radio") element.name = "radio";
  element.required = true;
  return { flags: { valueMissing: true }, message: element.validationMessage || "Required" };
};
