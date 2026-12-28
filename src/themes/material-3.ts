/** The theme for Material 3. */
import type { StyleTheme } from "../internal/theme-registry.js";
import { button } from "./material-3/button.js";
import { dark, light } from "./material-3/colors.js";
import { checkbox, field, radio, radioGroup, switchCss, textarea } from "./material-3/forms.js";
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
} from "./material-3/others.js";
import {
  dialog,
  menu,
  menuDivider,
  menuGroup,
  menuItem,
  option,
  select,
  tooltip,
} from "./material-3/popups.js";
import { derived, variables } from "./material-3/style.js";
import { vibrant } from "./vibrant.js";
import { centeredRipple, pressRipple, ripple } from "./material-2/ripple.js";

/** The theme for Material 3. The page loads the font Roboto itself. */
export const material3: StyleTheme = {
  name: "material-3",
  target: "@material/web 2.5.0",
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
