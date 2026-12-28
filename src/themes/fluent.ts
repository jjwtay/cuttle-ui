/** The theme for Fluent. */
import type { StyleTheme } from "../internal/theme-registry.js";
import { button } from "./fluent/button.js";
import { dark, light } from "./fluent/colors.js";
import { checkbox, field, radio, radioGroup, switchCss, textarea } from "./fluent/forms.js";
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
} from "./fluent/others.js";
import {
  dialog,
  menu,
  menuDivider,
  menuGroup,
  menuItem,
  option,
  select,
  tooltip,
} from "./fluent/popups.js";
import { derived, variables } from "./fluent/style.js";
import { vibrant } from "./vibrant.js";

/** The theme for Fluent 2, the design of Microsoft. */
export const fluent: StyleTheme = {
  name: "fluent",
  target: "@fluentui/react-components 9.75.3",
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
