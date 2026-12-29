/** The theme editor: a drawer with a form for color themes and one for style themes. */
import "cuttle-ui/accordion.js";
import "cuttle-ui/alert.js";
import "cuttle-ui/button.js";
import "cuttle-ui/dialog.js";
import "cuttle-ui/file-field.js";
import "cuttle-ui/select.js";
import "cuttle-ui/slider.js";
import "cuttle-ui/tabs.js";
import "cuttle-ui/text-field.js";

import { THEMES } from "../themes.js";
import { makeColorForm } from "./color-form.js";
import { jsonOf, moduleOf } from "./colors.js";
import { make } from "./dom.js";
import { checkTheme } from "./file.js";
import { readTheme } from "./read.js";
import { makeStyleForm } from "./style-form.js";
import { checkStyle, styleJsonOf, styleModuleOf } from "./styles.js";
import { makeThemeForm } from "./theme-form.js";
import { yourColors, yourStyles } from "./yours.js";

/**
 * Fills the drawer. `themes` has our style themes by name. `showColor` and `showStyle` get the name
 * of the theme to show.
 */
export const makeEditor = (drawer, { themes, showColor, showStyle }) => {
  const colors = makeThemeForm({
    texts: { choice: "Color theme", upload: "Upload a color theme", fresh: "my-colors" },
    yours: yourColors,
    makeParts: makeColorForm,
    check: checkTheme,
    toModule: moduleOf,
    toJson: jsonOf,
    instead: ({ scheme }) => scheme,
    changed: showColor,
  });
  const styles = makeThemeForm({
    texts: { choice: "Style theme", upload: "Upload a style theme", fresh: "my-style" },
    yours: yourStyles,
    makeParts: (events) => makeStyleForm(themes, events),
    check: checkStyle,
    toModule: (name, style) => styleModuleOf(name, style, themes.get(style.base)),
    toJson: styleJsonOf,
    instead: ({ base }) => base,
    changed: showStyle,
  });
  const forms = { colors, style: styles };

  const tabs = make(
    "cuttle-tabs",
    { label: "What to customize" },
    make("cuttle-tab", { value: "colors" }, "Colors"),
    make("cuttle-tab", { value: "style" }, "Style"),
    make("cuttle-tab-panel", { value: "colors" }, colors.element),
    make("cuttle-tab-panel", { value: "style" }, styles.element),
  );
  const showActions = () => {
    for (const [name, { actions }] of Object.entries(forms))
      for (const action of actions) action.hidden = name !== (tabs.value || "colors");
  };
  tabs.addEventListener("change", (event) => {
    if (event.target === tabs) showActions();
  });
  drawer.append(tabs, ...colors.actions, ...styles.actions);
  drawer.after(colors.dialog, styles.dialog);
  showActions();

  return {
    /** Says which themes the page shows, and which color themes its style theme has. */
    setShown({ style, color, colors: ours }) {
      colors.setOurs(
        Object.keys(ours).map((name) => [name, name]),
        (name) => readTheme(ours[name]),
        color,
      );
      styles.setOurs(
        THEMES.map(({ name, label }) => [name, label]),
        (name) => ({ base: name, values: {}, shadow: 100 }),
        style,
      );
    },
  };
};
