/** All components of the playground, in the order of the menu. Add a new one here. */
import { button, buttonGroup } from "./examples/button.js";
import { chart } from "./examples/chart.js";
import { donut } from "./examples/donut.js";
import { meter, sparkline } from "./examples/charts.js";
import { accordion, avatar, card, chip, divider, list, table } from "./examples/content.js";
import { colorPanel, colorPicker } from "./examples/colors.js";
import { dataGrid } from "./examples/data-grid.js";
import { dataTree } from "./examples/data-tree.js";
import { alert, badge, progress, skeleton, toast } from "./examples/feedback.js";
import { player } from "./examples/player.js";
import { ribbon } from "./examples/ribbon.js";
import {
  calendar,
  checkbox,
  combobox,
  datePicker,
  dateRangePicker,
  dateTimePicker,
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
import { appBar, breadcrumb, nav, pagination, tabBar, tabs, tree } from "./examples/navigation.js";
import { toolbar } from "./examples/toolbar.js";
import { carousel, refresh, sheet, swipe } from "./examples/touch.js";
import { dialog, drawer, menu, popover, tooltip } from "./examples/popups.js";

/** The groups of the menu. Keep each at seven or less: only that of the shown component is open. */
export const CATEGORIES = [
  "Actions",
  "Text and files",
  "Choices",
  "Dates and times",
  "Colors",
  "Data",
  "Charts",
  "Content",
  "Navigation",
  "Popups",
  "Touch",
  "Feedback",
];
export const COMPONENTS = [
  button,
  buttonGroup,
  textField,
  textarea,
  fileField,
  select,
  combobox,
  checkbox,
  radioGroup,
  switchComponent,
  toggleGroup,
  slider,
  calendar,
  datePicker,
  dateRangePicker,
  timePicker,
  dateTimePicker,
  colorPicker,
  colorPanel,
  dataGrid,
  dataTree,
  table,
  list,
  tree,
  player,
  sparkline,
  meter,
  chart,
  donut,
  accordion,
  avatar,
  badge,
  card,
  chip,
  divider,
  appBar,
  toolbar,
  ribbon,
  nav,
  breadcrumb,
  pagination,
  tabs,
  tabBar,
  dialog,
  drawer,
  menu,
  popover,
  tooltip,
  swipe,
  refresh,
  sheet,
  carousel,
  alert,
  toast,
  progress,
  skeleton,
];
