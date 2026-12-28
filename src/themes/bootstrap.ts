/** The theme for Bootstrap. */
import type { StyleTheme } from "../internal/theme-registry.js";
import { button } from "./bootstrap/button.js";
import { dark, light } from "./bootstrap/colors.js";
import { checkbox, field, radio, radioGroup, switchCss, textarea } from "./bootstrap/forms.js";
import {
  alert,
  badge,
  card,
  progress,
  tab,
  tabPanel,
  tabs,
  toast,
  toaster,
} from "./bootstrap/others.js";
import {
  dialog,
  menu,
  menuDivider,
  menuGroup,
  menuItem,
  option,
  select,
  tooltip,
} from "./bootstrap/popups.js";
import { derived, variables } from "./bootstrap/style.js";
import { vibrant } from "./vibrant.js";

/** The theme for Bootstrap. It does not need the CSS of Bootstrap. */
export const bootstrap: StyleTheme = {
  name: "bootstrap",
  target: "bootstrap 5.3.9",
  variables,
  derived,
  components: {
    button,
    "text-field": field,
    textarea,
    select,
    option,
    checkbox,
    "radio-group": radioGroup,
    radio,
    switch: switchCss,
    dialog,
    menu,
    "menu-item": menuItem,
    "menu-group": menuGroup,
    "menu-divider": menuDivider,
    tooltip,
    alert,
    toast,
    toaster,
    badge,
    progress,
    tabs,
    tab,
    "tab-panel": tabPanel,
    card,
  },
  colors: { light, dark, vibrant },
};
