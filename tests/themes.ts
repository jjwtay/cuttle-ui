/** All themes, for the tests that every theme has to pass. */
import type { StyleTheme } from "../src/theme.js";
import { bootstrap } from "../src/themes/bootstrap.js";
import { fluent } from "../src/themes/fluent.js";
import { ios } from "../src/themes/ios.js";
import { material2 } from "../src/themes/material-2.js";
import { material3 } from "../src/themes/material-3.js";
import { shadcn } from "../src/themes/shadcn.js";

export const THEMES: readonly StyleTheme[] = [material2, material3, bootstrap, shadcn, fluent, ios];
