# AGENTS.md

## Project Overview

Cuttle (`cuttle-ui`) is a library of web components that take on the look of different UI frameworks: Material 2, Material 3, Bootstrap, Tailwind (shadcn/ui), Fluent and iOS. It works in React, Angular, Vue, Svelte and plain HTML.

- [PLAN.md](PLAN.md) has the scope, the principles, the phases and the decisions. Read it first.
- [THEME-CONTRACT.md](THEME-CONTRACT.md) has the variables, the markup of the components and the format of a theme. Read it before working on a component or a theme.

**Status:** the baseline (phases 0 and 1), three more batches and the charts are built: 55 components, six framework themes, the playground, and demos in four frameworks. A 56th, the data tree, is being built: see [its plan](plans/data-tree.md). Version 0.1.0 is the first one on npm. How close the themes look still waits for a review by the maintainer.

## Working Rules

- **Ask Before What Cannot Be Taken Back:** Creating the repository on GitHub, pushing, a pull request, merging into `main`, a release and publishing to npm need the approval of the maintainer, each time.
- **Do Not Open Decisions Again** that are in `PLAN.md` or `THEME-CONTRACT.md` without a new fact. When one changes, update the document.
- **Nothing Private in the Repository:** No names or details of organizations, people or applications that the work is for, also not in commit messages. Private notes go in `*.local.md`, which git ignores.
- **Keep Personal Details Out of Requests:** What asks a server sends a general name as its user agent, and never an email address or a name of a person.

## Tech Stack & Tooling

- **Language:** TypeScript (strict mode enabled)
- **Components:** Lit, without decorators
- **Linter:** `oxlint`
- **Formatter:** `oxfmt`
- **Test Runner:** Vitest, with type-level tests, and in real browsers for what needs a DOM (`*.browser.ts`)
- **Compiler:** `tsc`. Only the files with Lit and with mingo are bundled.

## Repository Structure

One package at the root of the repository. It is not a monorepo.

```text
├── src/
│   ├── <component>.ts        # Public entry point of one component, such as button.ts
│   ├── themes/<theme>/       # One framework theme: its style, component CSS, colors and behaviors
│   └── internal/
│       ├── lit.ts            # The only module that imports Lit
│       ├── mingo.ts          # The only module that imports mingo, for the data grid
│       └── <component>/      # The small modules a component is made of
├── tests/                    # Unit, type-level and browser tests mirroring src/
├── demo/                     # Not published
│   ├── playground/           # Live, editable examples of every component, with dropdowns for the themes. No build step here, and two bundled files on the site
│   ├── drafts/               # Only there while a widget waits for a review. A draft goes away when its component exists
│   ├── phone/                # A small app in two drawn phones: the theme for iOS beside another one
│   ├── originals/            # The original components of the frameworks, to compare with. Has its own package.json
│   └── react/, angular/, vue/, svelte/  # The same small app in each. Each has its own package.json
├── docs/                     # The documentation site, in VitePress: guides for users. The playground is put into it
├── scripts/                  # Repository scripts and their tests
│   └── ai-docs/              # Makes the docs for AI in ai/, which is built and published, and not in git
├── PLAN.md
├── THEME-CONTRACT.md
├── AGENTS.md
└── package.json
```

- **One Package:** Do not add workspaces or a second published package unless explicitly requested. The widget platform is a separate library.
- **One Entry Point per Component,** imported as `cuttle-ui/button.js`. Importing it registers its tag. List each one in `exports`, and in `sideEffects` so that bundlers keep it.
- **Small Files:** Each file holds a single idea or feature, or a small group of related ones, and starts with a one-line comment saying what.
- **No Circular Dependencies.**

## Cuttle Conventions

### Components

- **Never a Visual Value in a Component:** Colors, sizes and motion come from the theme. A component never knows which theme or color theme is active.
- **Frameworks Decide the Look, We Decide the Features:** A component has the same features and behavior in every theme.
- **Baseline Components Stay Simple:** Propose a richer version as a separate widget, not as another option.
- **Markup Is Shared:** It has the parts that every theme needs, and what a theme does not use is hidden. The names of a `part` are public API.
- **Reactive Properties Use `static properties`,** with `declare` for the field. A class field without it silently breaks updates.

- **Consider Custom Events for Every Component:** Ask what an app needs to know, or wants to stop, that regular events do not say: that it opens, closes, is removed, or refuses something. Then:
  - Use the regular event where one fits, such as `change` for a new value, and never both for the same thing.
  - Name ours `cuttle-` and a verb, and use the names that exist before making a new one. What the page needs to know goes in `detail`, with an exported type.
  - Make it cancelable when the page may want to stop it. Do not let it bubble, unless it comes from a child, or one component in another is mistaken for it.
  - A component without custom events is fine. Say so in the pull request, so that it is a decision.
- **A Page Can Change Every Component from Outside,** without a theme of its own. For every component, and for every change to one:
  - Give a `part` to each piece that someone would want to style, and not to what only holds the layout together. A part in a list also says what is special about it, such as `day day-selected`.
  - Give a slot to each text and icon that it shows. An attribute for the text stays, because it is simpler. Use `icon()` for an icon: its slot has the name of its part.
  - What a page puts in a slot also counts for the name and the explanation that a screen reader gets. Use `SlotText`.
  - Add a condition that changes the look to `STATES` in `element.ts`, so that a page can use `:state()`.
  - A component inside another one passes on its parts with `exportparts`, and its slots.
  - No `!important`, because a page cannot change it back. Use `strong()`. The exceptions are reduced motion and the focus ring.
  - Do not give one piece two names, or rename one: names are public API.
- **Every Pressable Part Has a Pressed Look,** in every theme, that shows at once. See `src/themes/pressed.ts`.

### Themes

- **Every Theme Sets Every Variable.** A new variable needs a value that cancels its effect, written down in the contract, and a default in the library.
- **Spacing Follows the Variables:** Write padding, gaps and margins from 4px up as `space(12)`, with the size of the framework, and what lines up with them too. Not the inside of a drawing, such as a switch.
- **Derive Colors Inside the Component,** never on `:root`, or nested color themes break.
- **Behaviors Only Decorate:** They never change values, focus or ARIA, and respect `prefers-reduced-motion`.
- **Check Against the Original:** Take values from the published source of the framework, and write down its version. Never copy its code without checking its license.

### Accessibility

- **Accessibility Wins** where it conflicts with an exact match. The target is WCAG 2.2 AA.
- **Every Component Works With a Keyboard, a Screen Reader and in Windows High Contrast Mode.**
- **A Gap Is Allowed When It Is Written Down.** Some widgets cannot do everything for every reader, such as a form in a tree. First look for another way. When there is none, the maintainer decides, and the gap goes in `demo/playground/gaps.js` and in the table of `docs/accessibility.md`: who it is about, what does not work, and what an app does instead. `tests/gaps.test.ts` compares them. Never say that something works with a screen reader when only a test has looked at it.
- **Contrast Is Tested:** Focus indicators and `border-control` reach 3:1 in every color theme.

### Loading

- **Import Maps Are the Baseline:** The published files work from a static server with an import map and no build step, and in a bundler without configuration.
- **ECMAScript Modules Only.** Published files have no CSS imports, `process.env` or anything else that needs a build tool.
- **Lit Stays Internal:** Published code and types never import `lit`. Other modules get it from `src/internal/lit.ts`.
- **No Other Runtime Dependencies** unless explicitly requested. d3-shape and d3-array are optional peer dependencies, for charts only: they are never bundled, and only the files of those widgets import them.
- **Mark Every Widget That Needs an Optional Dependency,** with what to install and what to add to the import map: in the playground, its guide, the table in `README.md` and its TSDoc.

### Playground

- **Logos Are in `docs/public/`.** The README uses `logo-banner.svg`, which has its own background, and not a `<picture>` with `prefers-color-scheme`: that follows the system, which can differ from the theme of GitHub. The site switches the wordmark with its own theme.
- **Use Our Own Components for the Page Itself,** not only in the examples. When a component is finished, replace the plain HTML controls that it can stand in for, in the same change.

## Strict Test-Driven Development (TDD) Workflow

Every feature, bug fix, or refactor **must** follow the **Red-Green-Refactor** cycle: a failing test first, that fails for the right reason, then the least code that makes it pass, then cleaning up. Test behavior through the public API whenever possible: the attributes, properties, events, slots and parts of an element. Include type-level assertions (`expectTypeOf`) for generic or complex public types.

How close a theme looks to its original cannot be tested first. Compare it side by side in the playground, and leave that judgment to the maintainer.

## Coding Conventions

- **Strict TypeScript:** Never use `any`, `@ts-ignore`, or `@ts-expect-error` without an explicit, documented justification. Prefer `unknown` and type guards over `as`.
- **Explicit Exports:** Explicitly type all exported functions, classes, and constants, with a TSDoc comment on each public one.
- **Immutability:** Prefer `readonly` properties, `as const`, and pure functions where practical.
- **No Inline Suppressions:** Do not disable rules of `oxlint` in comments. Fix the code instead.

## Definition of Done (Completion Gate)

1. `npm run check` passes: `oxfmt --check`, `oxlint` without warnings, type-checking, tests and build.
2. `npm run test:browser` and `npm run test:playground` pass in Chromium, Firefox and WebKit. On a computer that cannot run all three, add `:docker` to either. After a change to forms, events or `src/react.ts`, also `npm run build:demos` and `npm run test:demos`. Angular needs Node.js 24.15 or newer. After a change to `docs/`, the originals or the import map of the playground, also `npm run docs:build` and `npm run test:site`.
3. The component has live, editable examples in the playground for all its variants and states, works there in every theme and color theme that exists, and its attributes, events, slots and parts are in `demo/playground/reference.js`. When it takes part in forms, it is also in `src/react.ts` and in `demo/angular/src/cuttle-forms.ts`.
4. `README.md`, `PLAN.md` and `THEME-CONTRACT.md` are updated to reflect any changes to public APIs, behavior, variables or decisions.
5. Every part, slot and state is described in `demo/playground/reference.js`. `tests/customize.browser.ts` checks this in the browser.
6. What the reference does not say about a component, such as where the focus goes or what a reader can still type, is a short note in `scripts/ai-docs/notes.ts`. Try it in a browser first. `tests/ai-docs.test.ts` checks that the pages stay short and complete.
7. Every custom event is documented in the same change: in the list in `README.md`, in `demo/playground/reference.js`, in the TSDoc of the component and in `src/react.ts`. `tests/events.test.ts` checks this.
8. What the component cannot do for every reader is in `demo/playground/gaps.js` and in `docs/accessibility.md`, in the same change.
9. A change that affects the published package has a changeset: run `npm run changeset`.
