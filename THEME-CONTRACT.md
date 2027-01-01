# Cuttle Theme Contract (draft)

Status: built, and waiting for review. All 51 components exist in all six themes, and what building them changed is part of this document. The paper tests in sections 7 to 9 and 12 are kept for their reasons; where a number differs, the code in `src/themes/` is right. See [PLAN.md](PLAN.md).

The project is called **Cuttle**. Its npm package is `cuttle-ui`, and `cuttle-` is the prefix for tags and CSS variables.

Reference versions for sections 4 to 10: **@mui/material 9.6.0** and **Bootstrap 5.3.9**. Section 12 lists the others. Values below come from their published source.

## 1. The contract in short

There is **one complete theme per framework** (Material 2, Material 3, Bootstrap, Tailwind, Fluent and iOS). Each consists of a style theme and its color themes:

- `light` (the default) and `dark`, in that framework's own colors
- `vibrant`, one palette of our own shared by all framework themes
- **Any number of others**, such as high contrast or a company's brand. A color theme can belong to one framework or be shared by all.

Frameworks are never mixed: Bootstrap's style in Material's colors is neither offered nor tested. Style and color stay separate layers so that a team can switch color theme or use its own brand colors without touching the style.

| Layer           | Supplies                                                                                          | Must not                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Color theme** | Values for a fixed set of color roles                                                             | Mention components, states or sizes                                       |
| **Style theme** | Style variables, component CSS (including how states derive from color roles), optional behaviors | Contain a literal hue; black and white are allowed only as mixing targets |
| **Component**   | Markup, state, accessibility, keyboard and form behavior                                          | Contain a visual value or know which theme is active                      |

A style theme can rearrange and decorate the markup, but it cannot change it. Each component therefore renders a **superset** of the parts every theme needs, and unused parts stay hidden (section 5).

### One shared variable list

All themes use the same list of variables. There are no private, per-framework variables.

- A variable may be added because only one framework needs it. In other themes it may do nothing.
- Every theme sets every variable. Where a theme doesn't want the effect, it sets a value that cancels it.
- **Test for adding one:** a value that cancels the effect must exist, and be written down with the variable. If there isn't one, the difference belongs in component CSS instead.
- **The library supplies a default for every variable**, in the component base CSS and defined in one place. Our own themes still set everything, and a test enforces it. The defaults exist so that a custom theme written for an older version keeps working when the list grows.

## 2. Color roles

A color theme sets every role below, plus the CSS `color-scheme` property.

**Intents:** `primary`, `secondary`, `success`, `warning`, `danger`, `info` and `neutral`. Each has seven roles:

| Role                             | Meaning                                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `--cuttle-color-primary`         | The color itself                                                                                                               |
| `--cuttle-color-on-primary`      | Text and icons on top of it                                                                                                    |
| `--cuttle-color-primary-shift`   | `black` or `white`: the direction that keeps `on-primary` readable when the color is pushed further                            |
| `--cuttle-color-primary-soft`    | A quiet background version, for soft buttons, alerts, badges and selected rows                                                 |
| `--cuttle-color-on-primary-soft` | Text and icons on the soft version                                                                                             |
| `--cuttle-color-primary-text`    | The color as text on `surface`, for outline and text buttons. Light grays and yellows need another value than the color itself |
| `--cuttle-color-primary-hover`   | Optional: the color of a solid button under the mouse, for frameworks that pick it by hand. Default: the color itself          |

`neutral` is for controls without emphasis, such as a Cancel button. In Fluent it is white with a gray border; in Material UI it is light gray. Its hover and pressed changes are gentler than the other intents', so styles may give it its own recipe.

**Neutrals:**

| Role                              | Meaning                                                                       |
| --------------------------------- | ----------------------------------------------------------------------------- |
| `--cuttle-color-surface`          | Page and control background                                                   |
| `--cuttle-color-surface-raised`   | Dialogs, menus                                                                |
| `--cuttle-color-on-surface`       | Main text; opaque, because styles derive transparent versions from it         |
| `--cuttle-color-on-surface-muted` | Labels, help text                                                             |
| `--cuttle-color-border`           | Dividers and decorative borders                                               |
| `--cuttle-color-border-control`   | Borders of form fields and similar controls; must reach 3:1 against `surface` |
| `--cuttle-color-focus`            | Focus indicators, one color for all intents; must reach 3:1 against `surface` |
| `--cuttle-color-shadow`           | Shadow color, without opacity                                                 |
| `--cuttle-color-scrim`            | Backdrop behind dialogs, including opacity                                    |

**Series:** `--cuttle-color-series-1` to `--cuttle-color-series-8` are the colors of the series in a chart, in this order. The intents cannot be used for that: they mean something, and in every theme some of them look too alike.

- The first one is close to the primary color of the framework.
- Each has a contrast of at least 3:1 with `surface`.
- Neighbors, and any two of the first three, look different, also to somebody who does not see red or green. `tests/series-colors.test.ts` calculates it.
- The defaults of the library can be seen on a light and on a dark surface, for a color theme that does not set its own.

**One number:** `--cuttle-color-tint-scale` is `1` in light color themes and `2` in dark ones. Styles multiply faint tints by it (section 10.1).

**Added for one framework:**

| Variable                      | Needed by                                                                                        | Value elsewhere                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------- |
| `--cuttle-color-hover-toward` | Fluent, whose buttons darken on hover in light mode (`black`) and lighten in dark mode (`white`) | Any value; other styles don't read it |
| `--cuttle-color-field-fill`   | shadcn/ui, whose fields have a faint fill in dark mode                                           | `transparent`, which cancels it       |

There are deliberately **no** finished hover, pressed, focus or disabled colors, only inputs such as `shift` and `hover-toward`. Those belong to the style theme.

## 3. Style variables

Shared by all components. A style theme sets every one.

| Group     | Variables                                                                              |
| --------- | -------------------------------------------------------------------------------------- |
| Shape     | `--cuttle-radius-control`, `--cuttle-radius-container`, `--cuttle-border-width`        |
| Type      | `--cuttle-font-family`, `--cuttle-font-size-{sm,md,lg}`, `--cuttle-font-weight-strong` |
| Spacing   | `--cuttle-space-{1..6}`                                                                |
| Elevation | `--cuttle-shadow-{1..4}`, built from `--cuttle-color-shadow`                           |
| Motion    | `--cuttle-duration-{fast,normal}`, `--cuttle-easing`                                   |
| Focus     | `--cuttle-focus-width`, `--cuttle-focus-offset`                                        |

The space between things follows the spacing. Our themes write it as `space(15)`, which is the size of the framework in pixels, made from these variables (`src/internal/css.ts`). What is smaller than 4px is a correction and stays as it is, and so do the sizes of the things themselves.

Other component-specific values, such as the height of a button, live in the style theme's component CSS. They become shared variables only when a second component needs them.

## 4. How states derive from colors

### The intent alias

The component maps its `intent` to aliases, so a style theme writes each recipe once instead of seven times:

```css
/* component base CSS */
:host([intent="danger"]) {
  --cuttle-intent: var(--cuttle-color-danger);
  --cuttle-on-intent: var(--cuttle-color-on-danger);
  --cuttle-intent-shift: var(--cuttle-color-danger-shift);
  /* the second value is the library's default */
  --cuttle-intent-soft: var(
    --cuttle-color-danger-soft,
    color-mix(in srgb, var(--cuttle-color-danger) 15%, var(--cuttle-color-surface))
  );
  --cuttle-on-intent-soft: var(--cuttle-color-on-danger-soft, var(--cuttle-color-on-surface));
}
```

### Derive inside the component, never on `:root`

A custom property is resolved on the element that declares it, and descendants inherit the result. If a theme declared `--hover: color-mix(... var(--cuttle-color-primary) ...)` on `:root`, a dark section nested in a light page would keep the light page's hover color.

**Rule:** any value that uses a color role is computed in component CSS. That includes the elevation variables, so themes declare those on `:host`.

### Recipes checked against the originals

| State                        | Recipe                     | Result    | Original  |
| ---------------------------- | -------------------------- | --------- | --------- |
| Bootstrap primary hover      | 15% toward `shift`         | `#0b5ed7` | `#0b5ed7` |
| Bootstrap primary pressed    | 20% toward `shift`         | `#0a58ca` | `#0a58ca` |
| Bootstrap warning hover      | 15% toward `shift` (white) | `#ffca2c` | `#ffca2c` |
| Bootstrap field focus border | 50% toward white           | `#86b6fe` | `#86b7fe` |
| Material primary hover       | 14% toward black           | `#1665b5` | `#1565c0` |

- `shift` exists because Bootstrap darkens blue buttons but lightens yellow ones. CSS can't yet make that choice reliably for us, so the color theme states it.
- Material ignores `shift` and always mixes toward black, including in dark mode. That is a style decision, which is why it isn't fixed in the color theme.
- Material picks its default hover colors by hand from a palette, so a formula gets close but not exact. This fits "very close, not pixel-identical".

## 5. Component markup

`part` names are public API. `data-*` attributes on the internal root are visible only to theme CSS inside the shadow root. A page has the most important ones as states, such as `:state(checked)`.

An icon is a `<span part="arrow" class="icon">` with a slot of the same name. A theme sets the size and the color of the part, and an icon of the page follows it. A theme does not use `!important`: `strong()` in `src/internal/css.ts` makes a rule win inside the component, and a page can still change it.

### Button

```html
<button part="base" data-variant data-intent data-size data-icon-only data-has-start data-has-end>
  <span part="effects" aria-hidden="true"></span>
  <slot name="start"></slot>
  <span part="label"><slot></slot></span>
  <slot name="end"></slot>
</button>
```

`effects` is an empty, clipped layer that ignores pointer events. Behaviors draw there.

`icon-only` makes it an icon button: round in Material 2, square in shadcn/ui. It needs an `aria-label`.

**Sizes.** `data-size` is `extra-small`, `small`, `medium` or `large`, also in a toggle. The last three are those of the framework. **Extra small is 24px high in every theme,** the smallest that WCAG 2.2 AA allows for something to press. `extraSmall()` in `src/themes/skinny.ts` makes it, and a theme only says how much room there is at the sides, and how large an icon is. shadcn/ui has this size itself, as `xs`, and ours follows it. Fields have it too, from `extraSmallField` in the same file, which goes after the other sizes of a theme.

**A skinny bar** has `size="small"`, and `data-size` on its `base`. It is 32px high, with `skinnyBar` from the same file, or 32px wide as a toolbar at a side. The player has the same size, and a ribbon is always skinny. A medium button or field in it gets the `data-size` of an extra small one, and a theme does nothing for that (`src/internal/bar.ts`).

**A bar with a color** tells the buttons and toggles in it how to be readable on it, with private variables (`src/internal/bar-variables.ts`). A theme uses them where a button or a toggle has the colors of the page: `INK` for the text that a pressed one goes toward, `--_bar-hover` and `--_bar-held` for the fill of one without a background, `--_bar-clear` for a background of its own, and `UNDER` for what a toggle lies on. What opens from the bar has the colors of the page again. `tests/colored-bar.browser.ts` checks 4.5:1 for every intent and color theme.

**Variants.** Every theme supports the same four, in every intent:

| Ours      | Material 2 | Material 3 | Bootstrap            | Fluent                              | shadcn/ui            | iOS    |
| --------- | ---------- | ---------- | -------------------- | ----------------------------------- | -------------------- | ------ |
| `solid`   | contained  | filled     | `btn-*`              | primary, or secondary for `neutral` | default, destructive | filled |
| `soft`    | _ours_     | tonal      | _ours_               | _ours_                              | secondary            | tinted |
| `outline` | outlined   | outlined   | `btn-outline-*`      | outline                             | outline              | _ours_ |
| `text`    | text       | text       | `btn-link` (closest) | subtle                              | ghost                | plain  |

_ours_ means the library has no equivalent, so we design it. Extras such as Material 3's elevated button are left out.

**Default:** a button with no options is `neutral` and `solid` in every theme, so a highlighted button is always a deliberate choice.

### Text field

```html
<div part="base" data-filled data-focused data-invalid data-disabled data-has-start>
  <label part="label" for="input">Label</label>
  <div part="control">
    <slot name="start"></slot>
    <input id="input" part="input" aria-describedby="help" />
    <span part="status-icon" aria-hidden="true"></span>
    <slot name="end"></slot>
    <fieldset part="outline" aria-hidden="true">
      <legend><span>Label</span></legend>
    </fieldset>
  </div>
  <div part="help" id="help"></div>
</div>
```

- `outline` exists only for Material. The hidden `legend` text cuts the gap in the border, the same technique Material UI uses. It works on any background, unlike painting a patch behind the label.
- `status-icon` exists for Bootstrap, which shows an icon inside invalid fields.
- `data-filled` must also be set for browser autofill, or a floating label will sit on top of the filled text.

### Dialog

```html
<dialog part="base" data-state="open" aria-labelledby="title" aria-describedby="description">
  <div part="scrim"></div>
  <div part="panel">
    <header part="header">
      <h2 part="title" id="title"><slot name="title"></slot></h2>
      <p part="description" id="description"><slot name="description"></slot></p>
      <button part="close" aria-label="Close"></button>
    </header>
    <div part="content"><slot></slot></div>
    <footer part="actions"><slot name="actions"></slot></footer>
  </div>
</dialog>
```

- `base` is a transparent layer filling the window, and `panel` is the visible box. This lets a theme choose the panel's position and whether the panel or the whole layer scrolls.
- `scrim` is a real element rather than the native `::backdrop`, because fading `::backdrop` out on close isn't reliable in every browser we support.
- `close` is rendered only when the author asks for it. An empty header, description or footer is not rendered, and `aria-describedby` is set only when there is a description. The close label must be translatable.

### The other components

The playground lists the parts of each. What themes need to know besides:

| Component                      | For themes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Textarea, select               | The markup of the text field. The select adds `popup` and `arrow`. Its button covers the whole `control`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Checkbox, radio, switch        | `box` with a `mark`, or `track` with a `thumb`, and `effects` around it. `data-checked`, `data-indeterminate`, `data-disabled`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Select, menu, tooltip: `popup` | `data-side` is where it opened, `data-state` is `open` or `closing`, and a theme sets the distance with `--_gap`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Combobox                       | The markup of the select, with its `input` in `chips`, after every `chip`. `chips` has `data-filled` when there are any, and `data-open`. `clear`, and `empty` and `loading` in the `popup`. `comboboxCss()` in `src/themes/combobox.ts` makes it from the select. An option has `data-current` when the keyboard is on it, without the focus                                                                                                                                                                                                                                                                                                                                                                                      |
| Option, menu item, tab         | `effects` for a ripple. `data-selected`, `data-expanded` and `data-disabled`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Alert, toast, card, dialog     | `data-has-title` and others like it say which slots are used                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Drawer                         | The markup of the dialog. `data-side` is where it lies, and a theme sets its width with `--_width`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Popover                        | `popup` as in the menu, with `title`, `content` and an `arrow`, which only shows when a theme says so                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Button group, toggle group     | `data-group` is `start`, `middle` or `end` on the button. Buttons overlap by the width of their border                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| List item, navigation item     | The same `base` and `action`. `data-usable` when it can be pressed, `data-selected` or `data-current`, and `effects`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Toolbar                        | `data-side` and `data-size` on `base`, with `content` and `end` in it. A theme sets how far the buttons are from the long edges with `--_pad`, from the short ones with `--_ends`, and the `gap`. `innerLine()`, `floating()` and `skinnyToolbar` in `src/themes/toolbar.ts` make the rest. A toggle in a bar at a side has `data-stacked`                                                                                                                                                                                                                                                                                                                                                                                         |
| Tab bar                        | `base` is as wide as the window and fixed at its bottom, with room for the line of a phone, and `list` has the tabs. `indicator` lies behind the current tab: give it a height, a color and a `transition`, and it slides. Without a color it does not show                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Tab bar item                   | The `base`, `action` and `effects` of a list item, with an `icon` above the `text`. `--_icon` is the size of the icon, and places the badge on its corner. From 600px on (`WIDE` in `src/internal/tab-bar/wide.ts`) the text is beside the icon, and the badge after it                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Badge                          | One with nothing in it is a dot. `dot()` in `src/internal/css.ts` makes it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Accordion item                 | `trigger`, `arrow` and `content`. `data-open`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Tree item                      | `row` has the `arrow` and the `text`, and `items` the rows in it. `data-parent`, `data-open`, `data-selected`, `data-disabled`, `data-size` and `data-guides` are on the `base`, so use `>` to reach the row. A theme sets `--_indent` for each level, `--_start` for the room before the arrow, and `--_box`, `--_box-line` and `--_box-radius` for the `checkbox`, with `data-checked` and `data-indeterminate`. While it is busy, `loading` is in the place of the `arrow`: a small circle of the progress component. After an error, `data-invalid` is on the `base`, and `error`, with `error-text` and `retry`, is under the `row`                                                                                           |
| Data tree                      | During a drag: `drop-line`, where the row would go, and `moving-name`, its name beside the pointer, with `moving-refused` where it cannot go. No framework has these, so they look the same in every theme, from its colors, corners and shadows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Data tree item                 | The same as a tree item, and a theme gives it the same CSS. `form`, for a form of the app, is in `items` too. `skeleton` is in the place of the text in a row that is still to come, which already has the `checkbox` that it gets. `data-found` is on the `base` for a moment after the app went to it. `more` is the button for its menu, 24px in every theme, which shows under the mouse. It is not there on a touch screen, where holding the row opens the menu. `dataTreeItemCss()` gives it its look from the CSS of a tree item. `data-active` is on the `base` while that menu is open. During a drag, `data-moving` is on that of the row that the reader holds, and `data-receiving` on that of the one it would go in |
| Data tree pager                | A row, as high as those of the tree, with `previous`, `number` or `field`, `next` and `range` in it. A theme makes it with `treePagerCss()` from the CSS of its tree item, what is under the pointer, and the corners of a button. Its buttons are 24px high, or `--_button`, in every theme, or it would be higher than a small row. `previous` and `next` also have the part `previous-over` or `next-over` while a dragged row is held over them                                                                                                                                                                                                                                                                                |
| Chip                           | `action`, `mark` and `remove`. Its colors are those of the button                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Slider                         | `track`, `fill` and a `thumb` for each handle, over real but invisible range inputs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Date range picker              | The markup of the date picker, with two texts and a `separator`. `shortcuts` is in the `popup`. A period in the calendar is a band on `td[data-band]` with the color `--_band`. Its days have `data-between`, and its first and last one `data-edge`                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Date picker                    | The markup of the text field, with a `toggle` and a `popup`. The calendar sets the size of a day with `--_cell`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Time picker                    | As the date picker, with a `time` in its `popup`. `data-view` on it is the name of the design, and `data-empty` says that there is no time yet. Every choice is a `cell`, in a `column` or on the `dial` of the clock. `timeCss()` in `src/themes/time.ts` colors every design, and a theme gives it the color under the pointer. `--_cell` is the height of a choice, and `--_corner` its corners                                                                                                                                                                                                                                                                                                                                 |
| Date and time picker           | The `calendar` and the `time` of those two in one `popup`, over the `actions`. With `data-beside` on the `.panel` the time is beside the days. Else there are `tabs` above them, and `data-shows` says which one shows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Color panel                    | `data-view` on `base` is the name of the design, and `data-empty` says that there is no color yet. What shows a color has it as `--_color`. Every color to press is a `swatch`, with `--_ink` for what is on it, and `data-faint` when it is almost white or almost black. Sliders are a `rail`, and the `area` and the `wheel` have a `knob` as they do. The colors are what it is about, so they are the same in every theme. `colorPanelCss()` in `src/themes/color.ts` makes it, and a theme gives it the corners                                                                                                                                                                                                              |
| Color picker                   | The markup of the date picker, with a `sample` of the color before the `input`, and the color panel in its `popup`. `colorPickerCss` goes after the field and the popup of a theme                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Player                         | `data-size`, `data-open`, `data-playing`, `data-waiting`, `data-seconds` and `data-empty` on `base`. The `bar` has the `line`: a `track`, a `fill` and a `thumb` as the slider, with the sizes `--_track`, `--_thumb` and `--_tall`. Above it is the `form`. `attachedPlayer()` and `floatingPlayer()` in `src/themes/player.ts` make the rest: a bar with a line at its top, or a card. A medium button of a page in its slot `end` is a small one, and an extra small one when it is skinny                                                                                                                                                                                                                                      |
| Sparkline                      | `data-shape` on `base`. An `<svg>` that is stretched to the size of the element, with a `line` and an `area`, or `bar` for all bars and `bar-last` for the last one. The `dot` is an element, so that it stays round, with `--_dot` as its size. `sparklineCss()` in `src/themes/charts.ts` makes it                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Meter                          | `data-shape`, `data-size`, `data-segments`, `data-patterns` and `data-empty` on `base`, with `--_meter` as the color that its limit has. A bar has a `track` with the `fill`, or with a `segment` for each part, and a `limit` for each line. An arc has the same names in an `<svg>`. A theme sets `--_height` and `--_arc` for each size, `--_radius` for the corners of the bar, and `--_cap` for the ends of the arc                                                                                                                                                                                                                                                                                                           |
| Chart                          | `data-patterns` on `base`. An `<svg>` with an `axis-label` for each text, `grid-line`, `axis-line`, and `line`, `area`, `bar` and `dot` in the color `--_series`. The `tip` is an element over it. The chart calculates with two values of the theme, so they are plain texts without a unit: `--_bar-radius` for the corners of bars in pixels, and `--_values-at`, `start` or `end`. A theme also sets the lines with `--_grid` and `--_axis`, and the box with the values with `--_tip`, `--_tip-ink`, `--_tip-border` and `--_tip-radius`. `chartCss()` in `src/themes/charts.ts` makes it                                                                                                                                     |
| Donut                          | `data-patterns` on `base`. An `<svg>` with a `slice` for each part, in the color `--_series`, and a `legend` with a `mark` in it. A theme says how round the slices are with `--_corner`, a number without a unit, where the circle has a radius of 100. `donutCss()` in `src/themes/charts.ts` makes it                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Ribbon                         | `data-layout`, `data-line`, `data-shown` and `data-title-above` on `base`. A tab with `context` has `data-context`. `ribbonCss()` in `src/themes/ribbon.ts` makes it, and a theme says how high a tab and its row are, and with `ribbonCard()` that the commands lie on a card. It has no original on the web                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Ribbon group                   | `data-line`, and `data-level`: `0` is all of it, `1` is without the texts of its small commands, and `2` is one button. The `content` is a grid of six half rows, with `--_row` as the height of a small command. `ribbonGroupCss()` makes it, with the room before the first one, for the corner of a card                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Ribbon item                    | `data-large`, `data-line`, `data-active` and `data-icon-only` on `base`. Its group hides the texts with `--_short`, and those of large ones with `--_shorter`, both `0px`, so that a screen reader still has them. `--_command-icon` is the size of its icon. `ribbonItem` makes it, for every theme                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Menu from the bottom           | `data-from-bottom` on the `popup`, which then has a `panel` with a `grip` and the items, and `cancel` under it. An item is at least `--_least` high. `menuFromBottom()` in `src/themes/touch.ts` goes after the menu of a theme                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Swipe                          | `row` has the `content` and the `menu` with the three dots, and `actions` are behind it. `data-listed` on `base` when it is in a list, `data-side` when the buttons of a side show, and `data-far` when letting go does what `full-swipe` says. A line that a theme draws between rows has the height or the width `--_row-line` in the row, so that it can be drawn around the swipe instead. `touchCss()` in `src/themes/touch.ts` makes this one and the next four, and a theme gives it corners, edges and lines                                                                                                                                                                                                               |
| Swipe action                   | Its colors are those of a solid button. A neutral one is a bit darker than the page, whatever the theme says, or it would not look like a button                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Refresh                        | The `circle` with the `icon` is in the `sign`. `--_y` is how far it is pulled, and `--_turn` goes from 0 to 1 until it is enough, and then there is `data-far`. With `--_moves: 1` the content makes room for the circle, and with 0 it is under it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Sheet                          | The `header` of a dialog under a `handle` with a `grip`. A theme sets the corners at the top, the edge and a `transition` for the `height`. `data-dragging` turns that off, and `data-state` is `open` or `closing`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Carousel                       | The `track` scrolls. `arrow` is also `previous` or `next`, and a `dot` has a `mark` in it, because a finger needs more room than what shows. `data-several` when several show, and a theme sets the `gap`. The `caption` of an item is on a dark ground in every theme, because a picture can have any color                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Table                          | Its CSS is in the page, not in a shadow root. Wrap every selector in `:where()`, so that the page can change it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Data grid                      | `row` and `header-row` have a `.cell` each. A theme sets the heights `--_row` and `--_head` for each `data-size`, `--_pad` beside a text and `--_line`. All rows have the same height. `data-odd` on a row, for `data-striped`. The background of a row goes in `--_tint`, because a column that stays in view needs it too                                                                                                                                                                                                                                                                                                                                                                                                        |
| Progress                       | `data-shape`, and `data-endless` without a value. The circle is an `<svg>` with a `track` and an `indicator`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

**The data grid draws the line around it itself,** and those between its cells, with the `--_line` of the theme. It depends on `borders`, so a theme gives its `base` a radius, and no border.

**Three variables of the data grid are for a page, and not for a theme:** `--cuttle-grid-row-height`, `--cuttle-grid-header-height` and `--cuttle-grid-cell-padding`. A theme does not set them. Without them, the sizes of the theme count. They are variables and not a `part`, because the grid has to know the height of a row to find those in view.

**Three variables are for the screen of a phone, and not for a theme:** `--cuttle-safe-top`, `--cuttle-safe-bottom` and `--cuttle-safe-inline` are how far to keep from its edges, where the clock and the line at the bottom are. Without them, the phone says it with `env()`, and in a browser window they are 0. The app bar, the drawer, the dialog, the toaster and all popups follow them (`src/internal/safe-area.ts`). So a theme gives a dialog a `max-height` of 100%, and not one made from `100dvh`.

**One variable is for a page, and set by the tab bar:** `--cuttle-bar-bottom` is how far the bar reaches from the bottom of the window. The toaster follows it, and a page can too, for something of its own that floats. The bar also sets `scroll-padding-bottom` on the page, so that what gets the focus is never behind it (`src/internal/tab-bar/room.ts`). Without a bar, or while it is hidden, neither is set.

**The text of a field is at least 16px on a touch screen,** whatever the theme says. Safari on an iPhone zooms in on a field with smaller text.

A checked checkbox or switch with the intent `neutral` uses the text color, because a light gray would not show enough whether it is on.

### Windows high contrast mode

In this mode (`forced-colors: active`) Windows replaces colors with the user's own and removes shadows. The library handles it, not the themes, in a small stylesheet that always wins: the CSS of the component and of the theme is in the layer `cuttle` (`@layer`), and this is in none. So a theme cannot get in its way, whatever selectors it has, and a page still changes everything with `::part()`.

- Focus is always shown with an `outline`. Themes that draw focus rings with `box-shadow` would otherwise show nothing.
- Every control and dialog has a visible border, even in themes that don't normally draw one.
- States use system colors such as `Highlight` and `GrayText`.
- Windows leaves the colors alone where a component has `forced-color-adjust: none`, such as on what is selected. So `src/internal/forced-colors.ts` takes away shadows and decorations of themes everywhere, and gives icons the color of the text around them. What a component needs of these, its own part of the stylesheet says again.
- A component in a selected row does not take over that this row chooses its own colors. Only a round progress does, because it is in the color of the text.

`tests/playground/accessibility/system-colors.e2e.ts` looks into every component, also under the pointer and while it is pressed. It finds colors that are not those of the system, and texts and icons that do not stand out.

## 6. Theme format

```ts
interface StyleTheme {
  name: string;
  target: string; // e.g. '@mui/material 9.6.0'
  variables: string; // section 3, except color-derived values
  derived: string; // color-derived values, such as shadows; each component declares them on :host
  components: { [name in ComponentName]?: string }; // "button", "text-field" and so on
  behaviors?: { [name in ComponentName]?: ThemeBehavior };
  // light and dark are required; any other names can be added
  colors: { light: string; dark: string; [name: string]: string };
}

interface ThemeBehavior {
  attach(ctx: {
    host: HTMLElement;
    effects: HTMLElement;
    signal: AbortSignal; // aborted on disconnect or theme change
  }): void;
}
```

- **All CSS in a theme is text,** so that a theme can be loaded without a browser, for example in a test. The library makes the style sheets and shares them between components. `colorTheme()` writes the text of a color theme from an object, so that TypeScript finds a missing color.
- **Style themes are registered in JavaScript**, for example `setStyleTheme(material2)`. Page CSS can't reach inside a shadow root beyond `::part`, so each component adopts the theme's stylesheet for it, after its own base CSS and before the high contrast stylesheet.
- **Color themes are plain CSS**, applied with an attribute such as `data-cuttle-color="dark"` on any element. They can be nested. `light` and `dark` come with the framework theme, `vibrant` is shared, and more can be added under any name. Component and style CSS must never check for a color theme by name; they read only its variables.
- **One style theme per page** for now. Nesting style themes adds complexity nobody has asked for.
- **Behaviors are decoration only.** They may draw in `effects` and listen to events. They may not change values, focus, ARIA or event handling, and they must respect `prefers-reduced-motion`. A component must work fully without them.

## 7. Paper test: button

| Aspect         | Material                         | Bootstrap                    | Covered by                                                                                  |
| -------------- | -------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------- |
| Padding        | 6px 16px, no border              | 6px 12px plus 1px border     | Component CSS. Material uses a transparent 1px border and 5px 15px, so variants don't shift |
| Radius         | 4px                              | 6px                          | `--cuttle-radius-control`                                                                   |
| Text           | 14px, weight 500, uppercase      | 16px, weight 400             | Component CSS; `text-transform` keeps the real text intact                                  |
| Hover          | Darker, higher shadow            | Darker or lighter by intent  | Recipes                                                                                     |
| Pressed        | Higher shadow and ripple         | Darker                       | Recipes and behavior                                                                        |
| Outlined hover | 4% tint (8% in dark mode)        | Fills with the intent color  | Component CSS and `--cuttle-color-tint-scale` (10.1)                                        |
| Focus          | Higher shadow and pulsing ripple | 4px ring, 50% opacity        | Component CSS and behavior; strengthened for accessibility (10.2)                           |
| Disabled       | Neutral gray                     | 65% opacity, keeps its color | Component CSS, using `on-surface` or the intent                                             |

**Pressed:** every theme shows a press at once, without a transition, also where the original shows nothing, as in shadcn/ui, or too little to see. A fill goes toward black, white or its text, and the text stays at 4.5:1. `src/themes/pressed.ts` has the recipe, and each theme says how strong it is. A ripple comes on top of it. A button that the page keeps pressed with `active` has `data-active`, and looks the same: a theme uses `:is(:active, [data-active])`.

**Ripple:** starts at the pointer, or at the center for keyboard use, and grows for 550 ms to cover the button at 30% opacity in the text color. It needs only `effects` and pointer and keyboard events, so it fits the behavior interface.

## 8. Paper test: text field

| Aspect         | Material (outlined)                                   | Bootstrap                                | Covered by                                                                        |
| -------------- | ----------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------- |
| Label          | Inside, floats onto the border when focused or filled | Static, above the field                  | Same `label` element, positioned by component CSS                                 |
| Border         | Notched outline                                       | Normal border on `control`               | `outline` shown or hidden                                                         |
| Input padding  | 16.5px 14px                                           | 6px 12px                                 | Component CSS                                                                     |
| Resting border | 23% of the text color                                 | `#dee2e6`                                | `border-control`, stronger than both originals (10.2)                             |
| Focus          | 2px primary border                                    | Lighter border and 4px ring, 25% opacity | Component CSS. The Material outline is an overlay, so thickening it moves nothing |
| Invalid        | Danger border and label                               | Danger border and icon                   | Component CSS and `status-icon`                                                   |
| Placeholder    | Hidden until the label floats                         | Always visible                           | Component CSS                                                                     |

The markup covers both. The riskiest part is label state: autofill, start icons, values set from code and form resets must all keep `data-filled` correct.

## 9. Paper test: dialog

| Aspect       | Material                                         | Bootstrap                                          | Covered by                                           |
| ------------ | ------------------------------------------------ | -------------------------------------------------- | ---------------------------------------------------- |
| Position     | Centered, 32px margin                            | Near the top, 28px margin (8px on small screens)   | Component CSS on `base`                              |
| Width        | Fits content, up to 600px                        | 500px                                              | Component CSS                                        |
| Long content | Content area scrolls, title and actions stay put | Whole dialog scrolls                               | `base` or `content` scrolls, chosen by component CSS |
| Surface      | 4px radius, no border, strongest shadow          | 8px radius, translucent border, no shadow          | Component CSS and `--cuttle-shadow-4`                |
| Dark surface | Surface lightened 16.5%, giving `#393939`        | Same as page background                            | Component CSS, see below                             |
| Dividers     | None by default                                  | Below the title and above the actions              | Component CSS                                        |
| Title        | 20px, weight 500                                 | 20px, weight 500 (documented markup)               | Component CSS                                        |
| Backdrop     | Black, 50%                                       | Black, 50%                                         | `--cuttle-color-scrim`                               |
| Motion       | Fades: 225 ms in, 195 ms out                     | Fades over 150 ms and slides down 50px over 300 ms | Component CSS                                        |

- **Material's dark surface** always mixes 16.5% white into `surface`. In light mode the surface is already white, so nothing changes and the recipe needs no light or dark check. `--cuttle-color-surface-raised` stays for themes that set a raised color directly.
- **Close button:** Bootstrap examples show one in the header, Material's usually don't. It is a function, so the page author turns it on with an attribute and every theme styles it. A theme may never hide it.

### Behavior the component owns

- **Modality:** native `showModal()`, which provides the top layer, makes the rest of the page inert and returns focus on close.
- **Closing:** Escape, the close button or a backdrop click, each reported through a cancelable event. A backdrop click counts only if the press both starts and ends outside the panel, so selecting text past the edge doesn't close it.
- **Exit animation:** the component sets `data-state="closing"`, waits for the theme's running animations to finish, then calls `close()`. Themes choose their own durations, and with no animation it closes at once.
- **Page scroll** is locked while open, without the page shifting sideways.
- **Name:** `aria-labelledby` points to the title. A dialog without a title needs an explicit label.

### Risk: content rendered outside the dialog

Many React and Angular libraries render menus and date pickers at the end of `<body>`. While a native modal dialog is open, anything there sits behind it and can't be clicked. Teams that put their existing widgets inside our dialog must render those popups inside it too. A test does this with a real select of Material UI, which needs `disablePortal`, and of Angular Material 22, which works by itself. [The guide](docs/frameworks.md) explains it.

## 10. Where the contract broke, and what we do

### 10.1 Some recipes depend on light or dark

Material's hover tint is 4% in light mode and 8% in dark. The style theme can't know which color theme is active, especially when nested. Color themes therefore also set `--cuttle-color-tint-scale` (section 2), and recipes multiply by it.

### 10.2 Faithful copies miss our accessibility target

WCAG 2.2 AA asks for 3:1 contrast on focus indicators and on borders needed to identify a control. The originals, measured on white:

| Element                       | Contrast      |
| ----------------------------- | ------------- |
| Bootstrap field border        | 1.30          |
| Material field border         | 1.74          |
| Bootstrap field focus border  | 2.06          |
| Bootstrap button focus ring   | 1.84          |
| Material focused field border | 4.60 (passes) |

**Decided: accessibility wins.** We change only these:

| Element                               | Our value                                         | Contrast in light / dark |
| ------------------------------------- | ------------------------------------------------- | ------------------------ |
| Material field border                 | 45% of `on-surface`                               | 3.35 / 4.53              |
| Bootstrap field border                | 50% of `on-surface`                               | 3.12 / 4.07              |
| Bootstrap focus ring and focus border | Primary at full opacity                           | 4.50 / 3.43              |
| Material button focus                 | Added outline in `focus`, offset from the button  | 4.60 / 10.71             |
| shadcn/ui focus ring                  | `focus` at full opacity, instead of a ring at 50% | at least 3               |

The field border values are what each color theme sets as `border-control`. A test measures `focus`, `border-control` and all text colors in every color theme.

**Text needs 4.5:1,** which some original colors miss. These differ from Material UI:

| Color                          | Original  | Ours       |
| ------------------------------ | --------- | ---------- |
| Text on solid `warning`, light | White     | Black, 87% |
| `warning` as text, light       | `#ed6c02` | `#b85000`  |
| `info`, light                  | `#0288d1` | `#0277bd`  |
| Text on solid `danger`, dark   | White     | Black, 87% |

And from the other frameworks:

| Color                                  | Original                     | Ours                    |
| -------------------------------------- | ---------------------------- | ----------------------- |
| Bootstrap `warning` and `info` as text | The color itself             | `#856404` and `#087990` |
| Fluent, text on solid `warning`        | White on a button would fail | Black                   |
| shadcn/ui, message of a `danger` alert | 90% of the color             | The full color          |

Everything else stays faithful. This will be the most visible difference from the originals, so tell the phase 0 reviewers about it.

## 11. Decisions made

1. **Material 2 and Material 3 are separate required themes.** Material 2 means Material UI's default look. In this document, "Material" on its own means Material 2.
2. **Accessibility wins over an exact match** where they conflict (10.2).
3. **One complete theme per framework**, with light, dark and vibrant color themes inside it. More color themes can be added without limit.
4. **The Tailwind theme matches shadcn/ui.**
5. **One shared variable list** (section 1). Variables only some themes need are fine if the others can cancel them.
6. **Separate colors for dividers and control borders.** Most of the chosen libraries do this:

   | Library    | Dividers                          | Form fields                                          |
   | ---------- | --------------------------------- | ---------------------------------------------------- |
   | Material 3 | `outline-variant`                 | `outline`                                            |
   | Fluent     | `colorNeutralStroke1` and similar | `colorNeutralStrokeAccessible` on the bottom line    |
   | shadcn/ui  | `border`                          | `input` (same value in light mode, stronger in dark) |
   | Material 2 | 12% of black                      | 23% of black                                         |
   | Bootstrap  | `border-color`                    | Same color                                           |

7. **Soft colors and a `neutral` intent** for every theme (section 2).
8. **Four button variants** in every theme: `solid`, `soft`, `outline` and `text` (section 5). The default is `neutral` and `solid`.
9. **Optional dialog description** (section 5).
10. **Windows high contrast mode** is supported by the library itself (section 5).
11. **The library supplies default values** for all variables, so older custom themes keep working (section 1).
12. **Phase 0 builds Material 2 and shadcn/ui.** Bootstrap, Material 3 and Fluent follow in phase 1.

## 12. Paper tests: Material 3, Fluent and shadcn/ui

References: **@material/web 2.5.0** (baseline Material 3 tokens, v0.192), **@fluentui/react-components 9.75.3**, and **shadcn/ui's `new-york` style** (v4 source, read December 2026).

**Result:** all three fit the markup with one small addition, the dialog description. They also led to new color roles, which are now in section 2.

### Button

| Aspect                      | Material 3                             | Fluent                                         | shadcn/ui                         |
| --------------------------- | -------------------------------------- | ---------------------------------------------- | --------------------------------- |
| Shape and size              | Pill, 40px high, 24px sides            | 4px radius, 32px high, 96px minimum width      | 8px radius, 36px high, 16px sides |
| Text                        | 14px, weight 500                       | 14px, weight 600                               | 14px, weight 500                  |
| Primary color, light / dark | `#6750a4` / `#d0bcff`                  | `#0f6cbd` / `#115ea3`                          | `#171717` / `#e5e5e5`             |
| Hover                       | 8% toward the text color, small shadow | Darker in light mode, **lighter in dark mode** | 90% opacity                       |
| Pressed                     | 12% toward the text color, ripple      | Much darker                                    | No change                         |
| Focus                       | 3px outline, 2px away                  | 2px black or white line inside the edge        | 3px ring, 50% opacity             |
| Fits today                  | Yes                                    | Yes, with `--cuttle-color-hover-toward`        | Yes, by mixing 10% of `surface`   |

- Material 3's ripple uses the same behavior as Material 2 with different numbers (450 ms, 12% opacity).
- Fluent's light colors can be calculated closely: 13% toward black gives `#0d5ea4` for hover (original `#115ea3`), and 45% gives `#083b68` for pressed (original `#0c3b5e`).

### Text field

| Aspect    | Material 3              | Fluent                                        | shadcn/ui                                            |
| --------- | ----------------------- | --------------------------------------------- | ---------------------------------------------------- |
| Label     | Floats into the border  | Above                                         | Above                                                |
| Border    | 1px `#79747e`, notched  | Light gray, with a darker bottom line         | 1px `#e5e5e5`                                        |
| Focus     | 2px primary border      | 2px brand line grows along the bottom, 200 ms | Border and 3px ring                                  |
| Invalid   | Danger border and label | Danger border, icon beside the message        | Danger border and ring                               |
| Dark mode | Same recipe             | Same recipe                                   | Adds a faint fill, using `--cuttle-color-field-fill` |
| Markup    | Existing `outline`      | `::after` on `control`, `::before` on `help`  | Nothing extra                                        |

### Dialog

| Aspect     | Material 3                              | Fluent                   | shadcn/ui                        |
| ---------- | --------------------------------------- | ------------------------ | -------------------------------- |
| Surface    | 28px radius, tinted `#ece6f0`           | 8px radius, large shadow | 10px radius, border, shadow      |
| Width      | Up to 560px                             | Up to 600px              | Up to 512px                      |
| Title      | 24px, weight 400                        | 20px, weight 600         | 18px, weight 600                 |
| Backdrop   | 32% black                               | 40% light, 50% dark      | 50% black                        |
| Motion in  | Slides 50px while the box grows, 500 ms | Scales from 85%, 250 ms  | Scales from 95%, 200 ms          |
| Fits today | Yes, `surface-raised` holds the tint    | Yes                      | Yes, with the `description` slot |

Material 3 animates the box, title, content and actions separately. When closing, the component must therefore wait for animations on all its parts and their pseudo-elements, not only the panel.

### Accessibility

| Element                   | Original contrast, light / dark | Our value                                                                                            |
| ------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Material 3 field border   | 4.33 / 5.87                     | Unchanged                                                                                            |
| Fluent field, bottom line | 6.19 / 6.48                     | Unchanged; the other three sides stay faint (1.53 / 2.53)                                            |
| shadcn/ui field border    | 1.26 / 1.47                     | 45% of `on-surface`: 3.16 / 4.36                                                                     |
| shadcn/ui focus ring      | 1.54 / 1.87                     | 50% of `on-surface`: 3.71 / 5.15. Its own ring color reaches only 2.59 in light mode even when solid |

### iOS

It came later, and was not tested on paper but with a trial of ten components. References: **iOS 26**, from Apple's guidelines, and **framework7 9.4.0** for what a web page needs. It fits the markup and the variables without a new one.

- **The page is gray and its groups are white,** or black and dark gray. These are `surface` and `surface-raised`. So a list, card, table or accordion needs no border and no shadow.
- **What floats is glass:** the buttons of an app bar, the tab bar, menus, lists of options, popovers, tooltips, toasts and dialogs. It is `surface-raised`, of which 70% to 85% is left, with what is behind it blurred. Text on it has the color `on-surface`, and reaches 4.5:1 on black and on white behind it.
- **One variable is for a page, and not for a theme:** `--cuttle-glass` says how much of the color is left, and `100%` turns glass off. It is also off for a reader who asks for more contrast.
- **The switch is green,** unless it has an `intent`. The endless circle of progress is gray, for the same reason.
- **Today in a calendar is solid only when it is chosen.** Another chosen day is soft, as in iOS.
- **A drawer is lighter than the page in the dark,** and the groups in it are lighter still, or black would be on black. It gives what is in it another `surface-raised`.

| What              | iOS      | Our value                                                                            |
| ----------------- | -------- | ------------------------------------------------------------------------------------ |
| White on the blue | 3.5 to 1 | A darker blue, `#1e6ef4`, which Apple has for more contrast: 4.6                     |
| White on green    | 2.2 to 1 | Black on `success` and `warning`                                                     |
| Edge of a field   | None     | `border-control`, 3:1. In iOS a field is a row in a group, and ours stands by itself |
| Edge of a switch  | None     | The same                                                                             |

## 13. Limits to accept

PLAN.md principle 7 applies here: frameworks decide the look, we decide the features.

- **Not every combination has an original.** For example, Material 3 and shadcn/ui define only a danger button among the status colors, and Bootstrap has no soft button. We have to design the missing ones, so reviewers can't compare them with anything.
- **Tailwind classes don't reach inside our components.** `class="px-6"` on `<cuttle-button>` affects the outer element, not the button inside. Tailwind teams will need our variables or `::part`, for example `[&::part(base)]:px-6`. This is a real change in how they work.
- **shadcn/ui has no single look.** Teams copy its code and edit it, and it now offers several styles. We match one style's defaults.

## 14. What is tested

All of this is, with three exceptions. How close a theme looks is for the maintainer to judge. Flashing on load was only looked at in the playground. Autofill has CSS, but no test, because a test cannot fill in a form as a browser does.

- Material 2 and shadcn/ui buttons, text fields and dialogs next to the originals, each in its own light and dark colors
- A dark section nested in a light page derives its own hover and pressed colors
- Every focus indicator and field border reaches 3:1, checked by an automated test that runs on every color theme
- Label state with autofill, form reset, start icons and values set from code
- Dialog: exit animation, page scroll lock, initial focus with slotted content, and popups from other libraries inside it
- Every button variant in every intent, including the ones we designed ourselves
- The keyboard, forms, limits and languages of the newer components, such as the calendar and the slider
- All components in high contrast mode, as Chromium imitates it. Not yet on a real Windows
- A theme with missing variables still renders usably from the defaults
- Changing framework theme at runtime leaves no ripple listeners behind
- No flash of unstyled components on load
