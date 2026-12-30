/** The theme for iOS. A trial: only the components below have their look. */
import type { StyleTheme } from "../internal/theme-registry.js";
import { button } from "./ios/button.js";
import { dark, light } from "./ios/colors.js";
import { field, switchCss, textarea } from "./ios/forms.js";
import { appBar, card, list, listItem } from "./ios/navigation.js";
import { dialog, menu, menuDivider, menuGroup, menuItem, option, select } from "./ios/popups.js";
import { derived, variables } from "./ios/style.js";
import { withPressed } from "./pressed.js";
import { vibrant } from "./vibrant.js";

/** The theme for iOS 26, with its glass. */
export const ios: StyleTheme = {
  name: "ios",
  target: "iOS 26, compared with framework7 9.4.0",
  variables,
  derived,
  components: withPressed({
    button,
    "text-field": field,
    textarea,
    select,
    option,
    switch: switchCss,
    dialog,
    menu,
    "menu-item": menuItem,
    "menu-group": menuGroup,
    "menu-divider": menuDivider,
    card,
    list,
    "list-item": listItem,
    "app-bar": appBar,
  }),
  colors: { light, dark, vibrant },
};
