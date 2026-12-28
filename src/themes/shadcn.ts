/** The theme for Tailwind: the look of shadcn/ui. */
import type { StyleTheme } from "../internal/theme-registry.js";
import { button } from "./shadcn/button.js";
import { dark, light } from "./shadcn/colors.js";
import { checkbox, field, radio, radioGroup, switchCss, textarea } from "./shadcn/forms.js";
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
} from "./shadcn/others.js";
import {
  dialog,
  menu,
  menuDivider,
  menuGroup,
  menuItem,
  option,
  select,
  tooltip,
} from "./shadcn/popups.js";
import { derived, variables } from "./shadcn/style.js";
import { vibrant } from "./vibrant.js";

/** The theme for Tailwind. It looks like shadcn/ui, and does not need Tailwind itself. */
export const shadcn: StyleTheme = {
  name: "shadcn",
  target: "shadcn/ui new-york (v4), December 2026",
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
