/** What the examples of all frameworks have in common, so that they show the same. */
import { SHAPES } from "../../playground/examples/shared.js";

export const FRUIT = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry (sold out)", disabled: true },
  { value: "mango", label: "Mango" },
];
export const ALERTS = [
  ["info", "A new version is ready."],
  ["success", "Your changes are saved."],
  ["warning", "Your trial ends tomorrow."],
  ["danger", "The file could not be saved."],
];
export const TABS = [
  { value: "profile", label: "Profile", text: "Your name and picture." },
  { value: "password", label: "Password", text: "Change your password." },
  { value: "billing", label: "Billing", text: "Your invoices.", disabled: true },
];
export const OSLO = "It lies at the end of a fjord, with forests on all other sides.";

export const CITIES = [
  ["Oslo", "Norway", "717,710"],
  ["Bergen", "Norway", "291,940"],
  ["Malmö", "Sweden", "362,133"],
];
export const SECTIONS = [
  { title: "Delivery", text: "We send your order on the same day." },
  { title: "Returns", text: "You can send it back for 30 days." },
  { title: "Repairs", text: "Not yet.", disabled: true },
];

/** An icon of the playground, by its name. */
export const Icon = ({ name, ...rest }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...rest}>
    <path d={SHAPES[name]} />
  </svg>
);
/** The icon that the examples of the playground use. */
export const Plus = (props) => (
  <svg viewBox="0 0 24 24" {...props}>
    <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);
export const Column = ({ width = 360, children }) => (
  <div style={{ display: "grid", gap: 16, maxWidth: width }}>{children}</div>
);
export const Row = ({ children }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>{children}</div>
);
