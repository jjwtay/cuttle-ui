# Cuttle: Project Plan

Named after the cuttlefish, which changes both color and skin texture to match its surroundings, as our color themes and style themes do. The npm package is `cuttle-ui`, and tags look like `<cuttle-button>`.

Status: phases 0 and 1 are built, and are in version 0.1.0, the first one on npm. How close the themes look still waits for a review. The theme design is in [THEME-CONTRACT.md](THEME-CONTRACT.md).

## Problem

Teams that want to share UI components often can't agree on a common base:

- They prefer different visual styles, such as Material, Bootstrap or Tailwind.
- They use different frameworks: React, Angular, Vue or Svelte.
- Complex enterprise widgets are usually paywalled, and few open source ones fit every style and framework.

## Decision

Build our own web component library, rather than forcing one existing framework on everyone. Web Awesome (formerly Shoelace) is a reference point for how a web component UI framework can work; it is not a dependency or a base to fork.

## Technical foundation

- **Lit**, bundled into our published package so consumers don't install or manage it. The public API is standard custom elements; Lit stays an internal detail.
- **TypeScript**, compiled to standard JavaScript.
- **No decorators.** Declare reactive properties with Lit's `static properties`. The decorators proposal moved back to TC39 stage 2.7 in May 2026 and no browser engine ships it. Guard against class fields overwriting reactive properties (a missing `declare`) with a compiler setting, lint rule or test.
- **Lit is the only default runtime dependency.** Anything else needs a specific justification, such as a rich text engine for the WYSIWYG editor. The data grid uses mingo, for filters that mean the same as on a server. It is bundled as Lit is, and only loaded with the grid.
- **What only a few widgets need is an optional dependency.** Charts use d3-shape and d3-array, for the math of their lines, stacks and arcs. They are optional peer dependencies and not bundled. Who uses such a widget installs them, and without a build step also adds them to the import map. Every other widget works without them.
  - **Each widget that needs one is clearly marked,** with what to install and what to add to the import map: in the menu and at the top of its page in the playground, in its guide, in the table of `README.md` and in its TSDoc. A test compares the marks with what the published files import.
  - A widget only gets such a dependency when it saves much work. The sparkline and the meter do without.
- **One package, not a monorepo.** Everything ships in `cuttle-ui`, with a separate import path for each component. The widget platform is a separate library.
- **Import maps are the baseline.** We target modern browsers that support import maps, and the library must work from plain static files with an import map and no build step. Bundling it into an app is equally supported and must work out of the box.
  - Published as standard ECMAScript modules only, with no CommonJS or UMD versions.
  - Published files contain nothing that needs a build tool, such as CSS imports or `process.env`.
  - Each component can be imported on its own, using the same import path with an import map or a bundler.
  - Apps may bundle our library, but modules meant to load into someone else's page must not. They import it by name and the page supplies one shared copy, because a browser allows each custom element tag to be registered only once per page.
  - Lit is a shared file inside our package, loaded by relative path, so it needs no import map entry.
- **Accessibility and browsers:** target WCAG 2.2 AA, Windows high contrast mode, and the current and previous versions of the major browsers. The goal is to be as accessible as we can. A widget that cannot do everything for every reader is allowed when the gap is written down where users look: see [the guide](docs/accessibility.md).
- **License:** MIT.

## Principles

1. **Framework neutral.** Components work in React 19, Angular, Vue and Svelte. Thin per-framework adapters are allowed where needed, such as Angular's `ControlValueAccessor` for forms.
2. **Themeable through CSS variables.** No hardcoded visual values in components.
3. **One complete theme per framework.** A team picks Material 2, Material 3, Bootstrap, Tailwind, Fluent or iOS and gets that framework's look. Frameworks are never mixed. Within each theme, style and color are separate layers, so a team can switch between light, dark, vibrant and any color themes added later, or use its own brand colors.
   - Style: shape, spacing, typography, borders, shadows, motion.
   - Color: palette and semantic roles such as primary, surface and danger.
   - Style themes decide how states such as hover, pressed and elevation derive from the color roles.
4. **Very close, not pixel-identical.** Themes should look at home beside the original framework. Where an exact match conflicts with our accessibility target, accessibility wins, so field borders and focus indicators are stronger than in the originals. Signature behavior counts too, such as Material's button ripple, which CSS variables alone won't cover. A theme is therefore CSS variables, component CSS and optional behavior hooks.
5. **Widgets use the shared theme layer.** If a widget or framework needs a new variable, it joins the one shared list and every theme sets it. It may do nothing in some themes, as long as they can cancel its effect.
6. **Wrap proven engines** for hard problems such as rich text editing.
7. **Frameworks decide the look; we decide the features.** Every component has the same features and behavior in every theme, even where the original framework lacks them. Where there is no original to copy, we design the look from that framework's existing parts. Example: Bootstrap removed submenus in version 3, but our menu has them in every theme, and the Bootstrap one is styled like a Bootstrap dropdown.
8. **Baseline components stay simple; richer versions are separate widgets.** A baseline component does what the original frameworks' standard version does, plus features we specifically decide every theme needs, such as submenus. A richer version becomes its own enterprise widget, built on the same foundations, instead of another option on the baseline component. Example: select shows several chosen items as plain text; a searchable select with removable chips is a separate widget.

## Phases

### 0. Proof of concept

Button, text field and dialog, in Material 2 and Tailwind (shadcn/ui) themes, each in its own light and dark colors, running in React and Angular. These two go first because they differ the most and raise the hardest questions. Bootstrap, Material 3 and Fluent follow in phase 1.

It includes a **playground page** with the real, working components, not pictures of them:

- Each component has one or more live code boxes. A box shows the running result and, beside or below it, the code that made it.
- The code can be edited, and the result updates as you type. A reset button brings back the original example.
- One dropdown picks the framework theme and another picks its color theme. Both apply to every box at once, without reloading and without losing edits.
- The examples cover all variants, intents, sizes and states of a component.
- An option shows the original framework's component beside ours, for judging how close it is.
- The chosen themes are kept in the address, so a view can be linked to. Edited code is not. The browser also remembers what the reader chose last, for an address without themes. A link never changes that.
- Each result runs in its own sandboxed frame, so a mistake in the code shows an error in that box and can't break the page.
- **A menu on the left lists the components by category,** and the page shows one component at a time. The categories are Actions, Forms, Navigation, Popups, Feedback and Content. The chosen component is kept in the address too, and changing it keeps the themes and the edited code. On a narrow screen the menu is in a drawer, which opens from a button. On a phone the title bar scrolls away, one low bar with both menus stays, and an example goes from edge to edge.
- **A second menu on the right lists the sections of the chosen component,** such as Sizes and Icons. It stays in place while the page scrolls, marks the section in view, and each section has its own address. Where there is no room for it beside the examples, it moves to a dropdown under the title bar, which also stays in place.
- **The page itself is made of our components,** such as the title bar with its dropdowns and checkbox, both menus, the drawer, the tables, and the Reset buttons. It follows the chosen theme and color theme too. A plain HTML control is only a stand-in until we have the component.
- **On the site it is bundled into two files,** one for the page and one for what the examples load. A browser downloads everything again for each sandboxed frame, so the page downloads it once and gives it to them. `scripts/playground-files.ts` makes both.
- In the repository it uses an import map, with no build step. Every new component, theme and color theme is added to it, and it becomes part of the documentation site in phase 1.

Phase 0 must also prove:

- The theme contract: variables, component CSS and behavior hooks
- Switching color theme within a framework theme, without changing its style
- Both ways of loading: a plain HTML page using an import map with no build step, and bundled into the React and Angular apps
- Forms: Angular forms integration, validation and React typings
- Tailwind users accept customizing components through variables and `::part`, since utility classes can't reach inside them

Done when reviewers who know Material and Tailwind well accept the result as "very close". The Material text field, the button ripple and shadcn/ui's strengthened borders and focus rings are the hardest parts of this test.

### 1. Baseline release

- 16 components to start with:
  - From phase 0: button (including icon buttons), text field, dialog
  - Forms: textarea, select, checkbox, radio group, switch
  - Popups: menu, tooltip
  - Feedback: alert, toast, badge, progress (bar and spinner)
  - Layout: tabs, card
- Menu features, in every theme:
  - Grouped and ungrouped items, with optional headings and dividers
  - Checkable items, and items of which one is chosen
  - Submenus of any depth, opening to the side of their item, or to the other side when there's no room. The usage guide advises stopping at one level
  - On phones, and where a submenu fits on neither side, it replaces the current menu, with a Back item at the top. A phone is a narrow window with a finger as the pointer: a narrow window or frame on a computer keeps submenus at the side. `submenus="replace"` does it everywhere
  - Submenus open on hover, or only on click with `submenu-on="click"`. One that replaces its menu never opens on hover, because it would take away what the mouse is on
  - Full keyboard control, and moving the mouse diagonally toward a submenu doesn't close it
- Select features, in every theme:
  - Draws its own list instead of using the browser's built-in one, sharing a popup foundation with menu and tooltip. Bootstrap has no list of its own, so ours is styled like a Bootstrap dropdown
  - Choosing one item or several. Several items show as plain text, shortened when they don't fit
  - Must work well on phones and with keyboard and screen readers, since the browser no longer handles that for us
- Components accept any icon; we don't ship an icon set
- 20 more, in three batches, chosen by comparing Bootstrap, Material 2, Material 3, Fluent and shadcn/ui:
  - Surfaces: divider, accordion, popover, drawer, chip, button group (also as a split button), toggle group, avatar, skeleton
  - Finding the way: list, breadcrumb, pagination, app bar, navigation, table (only the look; the data grid is an enterprise widget)
  - Input: slider with one or two handles, file field, calendar, date picker, time picker
- The tab bar: the main pages of an app at the bottom of a phone, in every theme. [Its plan](plans/tab-bar.md) says what it does, and what it leaves to the page
- The toolbar: tools at any side of a page, also as a skinny one. [Its plan](plans/bars.md) also has the extra small buttons and the skinny app bar
- The color picker, with six designs, and the panel in it for a page. [Its plan](plans/color-picker.md) says how they work
- The ribbon: tabs with groups of commands, that get smaller by themselves. [Its plan](plans/ribbon.md) also has the extra small fields
- What a finger moves: buttons behind a row, pull to refresh, a sheet with some heights, a carousel, and a menu from the bottom. All of them also work with a mouse and a keyboard. [Their plan](plans/touch.md) says how
- Only when someone asks: stepper, rating, floating action button, one-time code field, command palette. [The list of ideas](plans/ideas.md) has these and more, with how many other libraries have each
- Not planned, because it is about making apps, and not about components: a guide or an example for apps on the home screen of a phone. Our components only keep working well in them
- Not planned, because CSS or another component does it: grid, container, typography, transitions (with [a guide](docs/page-transitions.md) for those between pages), aspect ratio, scroll area, and autocomplete, which is the searchable select of phase 2
- Required framework themes:
  - Material 2 (Material UI's default look)
  - Material 3 (Google's current design)
  - Bootstrap
  - Tailwind (matching shadcn/ui, since Tailwind has no component look of its own)
  - Fluent (Microsoft)
  - iOS (Apple), for apps on the home screen of an iPhone. It was overlooked at first, and is built now. [Its plan](plans/ios-theme.md) says how
- A custom 3D example theme with gradient buttons that look pressed when active
- Color themes within every framework theme: light and dark in the framework's own colors, plus one shared vibrant palette of our own. These are the starting set; more can be added at any time
- Verified in React 19, Angular, Vue and Svelte
- Documentation site: the playground, with the reference of each component on its page, and the guides in `docs/`. A change in `main` publishes it to GitHub Pages
- Guide to creating a custom theme

#### The theme editor

A drawer at the right of the playground, opened with **Customize** in the title bar, makes a theme without writing code. The page stays usable beside it, and every example shows the changes at once.

- **Colors and Style are two tabs of one drawer.** Colors sets the color variables, and Style the style variables: corners, lines, fonts, text sizes and shadows. A new look for a component still needs CSS, as in the guide.
- **It starts from a theme that exists.** The reader picks ten colors, and the others follow from them. An advanced part has the others, for changing them by hand.
- **It checks the contrast while the reader edits,** with the same pairs as our tests, and offers the nearest color that is enough.
- **The drawer keeps its own colors, and always has a reset,** because a bad color theme makes the page itself unreadable.
- **Uploads are data (JSON), and never code.** The page checks a file, and says what is wrong with it. Uploaded themes are in the dropdowns under "Yours", and only in the browser of the reader.
- **Two downloads:** JSON, to upload or share, and a file that is ready to use in an app.

In this order, each finished before the next:

1. Done: a drawer that leaves the page usable, and the editor for color themes: preview, contrast check, downloads
2. Done: uploading color themes, and keeping them in the dropdown. They are saved while the reader edits
3. Done: the same for style themes. A style builds on one of ours and only has what is different. The form shows the variables that do something in that theme, and says which components follow them
4. Done: spacing. The themes follow `--cuttle-space-1` to `--cuttle-space-6`, and look the same as before by default. Sizes of 1 to 3 px, the inside of a switch, and room for an icon stay as they are. `line-height` and `font-weight-normal` had no use, and are gone

#### Changing components from outside

Web Awesome showed how much a page can do with parts and slots. We follow the principle, not its numbers.

- **Everything that a component shows can be changed:** a part for each piece that someone would want to style, a slot for each text and icon, and a state for each condition that changes the look
- **An icon has a slot with the name of its part,** so that any icon set fits. We still have none of our own
- **An attribute is enough for a text without markup.** The slots `label` and `help` are for a link or an icon, and count for screen readers too
- **A page always wins from a theme.** No theme uses `!important`, except for reduced motion and the focus ring
- **One name for one piece,** because names are public API. Web Awesome has two for many
- The playground describes every part, slot and state, and a test compares that with the real components
- **Docs for AI are in the package,** in the folder `ai`, and on the site from `llms.txt`. A script makes them from the reference and the examples of the playground with every build, so they are not in git. They are short on purpose: what every field has stands once, and an example that only shows looks is left out. What an AI guessed or looked up in our code is in `scripts/ai-docs/notes.ts`

### 2. Enterprise widgets

Each widget is its own feature, starting from a written plan and reference images. References may be in any theme; the finished widget must fit all of them.

1. Searchable select, for one or several choices, with several shown as removable chips. It goes first, because later widgets such as the data grid can use it. It is built, as `<cuttle-combobox>`. See [its plan](plans/searchable-select.md)
2. Date range picker, because it can use our calendar. It is built. See [its plan](plans/date-range-picker.md). Then the tree view, as `<cuttle-tree>`: it is built. See [its plan](plans/tree-view.md)
3. The data grid, `<cuttle-data-grid>`: our own, without an engine. The first version is built: it shows data, sorts, lets a reader choose rows and change widths, keeps columns in view, filters, and has a toolbar, an export and pages. It takes rows from a server too. The reader can move its columns. Editing cells comes later. See [its plan](plans/data-grid.md)
4. More, for apps that show much data. All of them are built, in this order, because the later ones use the earlier ones:
   1. Extra small buttons, skinny bars, and a toolbar for the sides of a page. They are built. See [the plan](plans/bars.md)
   2. A field for a date and a time together, `<cuttle-date-time-picker>`. It is built. See [the plan](plans/date-time-picker.md). It shares six designs to choose a time from with the time picker. See [their plan](plans/time-views.md)
   3. A player, that goes through a period of data, `<cuttle-player>`. It is built. Live data comes later. See [the plan](plans/player.md)
   4. A ribbon, that takes the place of the app bar, `<cuttle-ribbon>`. It is built. See [the plan](plans/ribbon.md)
5. Done: charts. A sparkline, a meter, a chart with lines, areas, bars and dots, and a donut. Only the last two need d3. See [their plan](plans/charts.md)
6. The data tree, `<cuttle-data-tree>`, for thousands of rows in each other: with pages, rows that the app draws, and another order by dragging or with a menu. It is built, and waits for a trial with a real screen reader. See [its plan](plans/data-tree.md)
7. WYSIWYG editor, last

### 3. Widget platform (separate library)

Loads components into one UI from a configuration file, with each `src` pointing to an ECMAScript module. Built on top of the baseline library. Starts after the first two enterprise widgets, so real components shape its loading and versioning rules.

## Maintenance

- The maintainer approves all changes. Later, each framework theme can get its own champion.

## Risks

| Risk                                                                                           | Response                                                                       |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Themes aren't close enough                                                                     | Prove the hardest cases in phase 0                                             |
| More requests than can be maintained                                                           | The maintainer approves all requests; add a champion per framework theme later |
| Building our own components is more work, especially accessibility, keyboard and form behavior | Keep the baseline list small and settle the shared foundations in phase 0      |
| Source frameworks change their look                                                            | Record which version each theme targets                                        |
| Widget platform loads third-party code                                                         | Settle trust and version conflict rules before building it                     |

## Open questions

- Which shadcn/ui style should we match? The paper test used `new-york`.
