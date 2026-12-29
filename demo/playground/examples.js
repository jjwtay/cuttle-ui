/** All components of the playground, in the order of the menu. Add a new one here. */
import { button, buttonGroup } from "./examples/button.js";
import { accordion, avatar, card, chip, divider, list, table } from "./examples/content.js";
import { dataGrid } from "./examples/data-grid.js";
import { alert, badge, progress, skeleton, toast } from "./examples/feedback.js";
import {
  calendar,
  checkbox,
  combobox,
  datePicker,
  dateRangePicker,
  fileField,
  radioGroup,
  select,
  slider,
  switchComponent,
  textarea,
  textField,
  timePicker,
  toggleGroup,
} from "./examples/forms.js";
import { appBar, breadcrumb, nav, pagination, tabs, tree } from "./examples/navigation.js";
import { dialog, drawer, menu, popover, tooltip } from "./examples/popups.js";

export const CATEGORIES = ["Actions", "Forms", "Navigation", "Popups", "Feedback", "Content"];
export const COMPONENTS = [
  button,
  buttonGroup,
  textField,
  textarea,
  select,
  combobox,
  checkbox,
  radioGroup,
  switchComponent,
  toggleGroup,
  slider,
  fileField,
  calendar,
  datePicker,
  dateRangePicker,
  timePicker,
  appBar,
  nav,
  breadcrumb,
  pagination,
  tabs,
  tree,
  dialog,
  drawer,
  menu,
  popover,
  tooltip,
  alert,
  toast,
  progress,
  skeleton,
  accordion,
  avatar,
  badge,
  card,
  chip,
  divider,
  list,
  table,
  dataGrid,
];
