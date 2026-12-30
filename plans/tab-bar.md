# Plan: the bar with tabs

Status: **decided and built**, in all six themes. The small app in `demo/phone/` uses it. This is step 4 of [the plan for iOS](ios-theme.md), and for all six themes.

The bar at the bottom of an app on a phone, with an icon and a word for each main page. The reader always sees where they are, and is one press away from the others.

## What others do

Read in the published packages in December 2026.

|                               | Material UI 9.6            | Material Web 2.5, unfinished | Ionic 9.1                | Framework7 9.4           | Vuetify 4.4              |
| ----------------------------- | -------------------------- | ---------------------------- | ------------------------ | ------------------------ | ------------------------ |
| A tab can be a link           | Yes                        | No                           | Yes                      | Yes                      | Yes                      |
| What a screen reader hears    | Buttons                    | Tabs                         | Tabs                     | Links                    | Buttons                  |
| Text under each icon          | Only the current one shows | Yes, can be turned off       | Yes, can be turned off   | Yes                      | Yes, can be turned off   |
| Another icon when current     | The page does it           | Yes                          | The page does it         | The page does it         | The page does it         |
| A number on an icon           | The page does it           | Yes                          | Yes                      | Yes                      | The page does it         |
| Keeps its place on the screen | The page does it           | The page does it             | Yes, inside its own page | Yes, inside its own page | Yes, inside its own page |
| With the keyboard of a phone  | Nothing                    | Nothing                      | Hides                    | Nothing                  | Nothing                  |
| More than five                | Get narrower               | Get narrower                 | Get narrower             | Scroll, when asked       | Get narrower             |

**Bootstrap, shadcn/ui and Fluent for React have none.**

**What Apple and Google ask for:** [Apple](https://developer.apple.com/design/human-interface-guidelines/tab-bars) wants few tabs, a word with each icon, and the bar always in view. It is for going somewhere and not for doing something, and a tab is never disabled or hidden. [Google](https://developer.android.com/reference/kotlin/androidx/compose/material3/ShortNavigationBar.composable) wants three to five on a small screen, spread evenly. On a wider screen they are in the middle.

## What it looks like in a page

```html
<cuttle-tab-bar label="My app">
  <cuttle-tab-bar-item href="/" current>
    <svg slot="start">…</svg>
    Trips
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="/messages">
    <svg slot="start">…</svg>
    <svg slot="current">…</svg>
    Messages
    <cuttle-badge slot="end" intent="danger" aria-label="2 new">2</cuttle-badge>
  </cuttle-tab-bar-item>
</cuttle-tab-bar>
```

**It is written like `<cuttle-nav>`,** with `href`, `current`, and the slots `start` and `end`. So a page can have the bar on a phone and the navigation at the side on a wide screen, from the same data.

## What it does

- **Each tab is a link,** or a button without `href`. The page says which one is `current`, as in `<cuttle-nav>`. A router of React, Angular, Vue or Svelte does that already.
- **It is always at the bottom of the window,** also when the page is short. It keeps its own place free at the end of the page, so that nothing stays hidden behind it. It keeps away from the line at the bottom of a phone.
- **The icon of the current tab** can be another one, such as a filled one, in the slot `current`. Without it, the same icon stays.
- **A number or a dot** goes in the slot `end`, and sits on the corner of the icon. An empty badge becomes a dot. Beside the icon it would cover the text, so on a wide window it is after the text.
- **Toasts appear above it,** without anything from the page. What gets the focus with the keyboard is not behind it either.
- **On a wide window** the tabs are in the middle, with the text beside the icon. A page that wants a `<cuttle-nav>` there hides the bar with one line of CSS, and we show how.
- **More than five tabs** get narrower. There is no tab "More": Apple advises against it, because nobody finds what is in it. The guide says to use three to five.

**No custom events.** A page listens to `click`, and can stop it, as with any link.

**Keyboard and screen reader:** it is a `<nav>` with a list of links, and the current one has `aria-current="page"`. Tab goes to each of them. It does not use the roles for tabs, as Ionic and Material Web do: those are for parts of one page, and `<cuttle-tabs>` has them.

**The keyboard of a phone** covers the bar, so nothing has to hide. Safari does that, and [Chrome since version 108](https://developer.chrome.com/blog/viewport-resize-behavior). In iOS 26 some people saw [bars in the wrong place](https://developer.apple.com/forums/thread/800125) after the keyboard had closed. We cannot see that here, so it goes on the list for somebody with an iPhone.

**Large text:** the bar gets higher. A word that does not fit ends in "…", and a screen reader still reads all of it.

## The look

| Theme      | Example                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------ |
| iOS        | A floating piece of glass, 62px high, with a gray shape behind the current tab that slides along. The text is blue |
| Material 3 | 80px high as in Material Web, with a small shape behind the icon. Newer Android apps have 64px                     |
| Material 2 | Bottom navigation of Material UI: 56px, the current one in the main color. The texts always show, unlike there     |
| Fluent     | None on the web. Made from its tabs: a short line in the main color, and a filled icon                             |
| Bootstrap  | None. Made from its navbar and nav, with a line at the top                                                         |
| shadcn/ui  | None. Made from its sidebar and navigation, with a line at the top                                                 |

**Text on glass has to stay readable,** whatever scrolls under it. So the shape behind the current tab of iOS is solid, and the others have the full text color. A test calculates this, as for the other glass.

## Steps

Each step ends with something that works, with tests.

1. **The bar with links and buttons,** its place on the screen, the keyboard and the screen reader, in all six themes
2. **The number, the dot, the other icon and the toasts**
3. **The playground, the guide, the types for React and a changeset.** The app in the two phones uses the component, and the draft goes away

It is done when it passes the completion gate in `AGENTS.md`, and also:

- Five tabs fit on a screen of 320 pixels wide in every theme, and each is at least 44 pixels high
- The end of a page is never behind it, on a phone and in a normal window

## Not in this plan

- **Getting smaller while the reader scrolls,** as some apps in iOS 26 do. It needs a script that follows the scrolling
- **A round search button beside the bar,** as in iOS 26
- **A button in the middle that does something,** such as a plus. Apple advises against it
- **Going to the top when the current tab is pressed.** The small app does it, with one line in the page. The guide for installed apps shows it

## Decided by the maintainer

1. **No tab "More",** and no limit: with more than five they only get narrower.
2. **On a wide window the bar stays at the bottom,** and does not turn into something at the side by itself. The page decides.
3. **In Material 3 it is 80px high,** as in the library that our theme follows, and not 64px.
