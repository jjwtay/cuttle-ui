/** The theme for Material 2: the default look of Material UI. */
import type { StyleTheme } from "../internal/theme-registry.js";
import { button } from "./material-2/button.js";
import { dark, light } from "./material-2/colors.js";
import { checkbox, field, radio, radioGroup, switchCss, textarea } from "./material-2/forms.js";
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
} from "./material-2/others.js";
import {
  dialog,
  menu,
  menuDivider,
  menuGroup,
  menuItem,
  option,
  select,
  tooltip,
} from "./material-2/popups.js";
import { derived, variables } from "./material-2/style.js";
import { vibrant } from "./vibrant.js";
import { centeredRipple, pressRipple, ripple } from "./material-2/ripple.js";

/** The theme for Material 2. The page loads the font Roboto itself, as with Material UI. */
export const material2: StyleTheme = {
  name: "material-2",
  target: "@mui/material 9.6.0",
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
  behaviors: {
    button: ripple,
    checkbox: centeredRipple,
    radio: centeredRipple,
    switch: centeredRipple,
    option: pressRipple,
    "menu-item": pressRipple,
    tab: ripple,
  },
  colors: { light, dark, vibrant },
};
