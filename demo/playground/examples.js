/** All components of the playground, in the order of the menu. Add a new one here. */
import { button } from "./examples/button.js";
import { alert, badge, progress, toast } from "./examples/feedback.js";
import {
  checkbox,
  radioGroup,
  select,
  switchComponent,
  textarea,
  textField,
} from "./examples/forms.js";
import { card, tabs } from "./examples/layout.js";
import { dialog, menu, tooltip } from "./examples/popups.js";

export const CATEGORIES = ["Actions", "Forms", "Popups", "Feedback", "Layout"];
export const COMPONENTS = [
  button,
  textField,
  textarea,
  select,
  checkbox,
  radioGroup,
  switchComponent,
  dialog,
  menu,
  tooltip,
  alert,
  toast,
  badge,
  progress,
  tabs,
  card,
];
