/** What all demos share, so that they show the same app. */
import { setStyleTheme } from "cuttle-ui/theme.js";
import type { StyleTheme } from "cuttle-ui/theme.js";
import { bootstrap } from "cuttle-ui/themes/bootstrap.js";
import { fluent } from "cuttle-ui/themes/fluent.js";
import { ios } from "cuttle-ui/themes/ios.js";
import { material2 } from "cuttle-ui/themes/material-2.js";
import { material3 } from "cuttle-ui/themes/material-3.js";
import { shadcn } from "cuttle-ui/themes/shadcn.js";

export const THEMES: readonly StyleTheme[] = [material2, material3, bootstrap, shadcn, fluent, ios];
export const KINDS = [
  { value: "work", label: "Work" },
  { value: "home", label: "Home" },
];

/** Shows the theme with this name. */
export const showTheme = (name: string): void => {
  const theme = THEMES.find((one) => one.name === name);
  if (theme) setStyleTheme(theme);
};
