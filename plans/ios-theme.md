# Plan: a theme for the iPhone

Status: **decided**. Step 1 is built, and the trial of step 2 waits for a look by the maintainer. The decisions are at the end.

A sixth framework theme, `ios`, with the look of the iPhone. An app that is installed from the browser then looks at home there, as it does on Android with Material. A theme alone is not enough for that, so this plan also has the few other things that such an app needs.

## Is it missing?

Yes. None of our documents mentioned the iPhone or web apps before this plan. So it was not weighed and turned down, but overlooked.

**For it:**

- **Many readers have one.** In November 2026 iOS had 28% of the use of the web on phones in the world, and 37% in Europe, [says StatCounter](https://gs.statcounter.com/os-market-share/mobile/worldwide). In the United States it is more than half.
- **As many developers use it as Fluent.** Ionic, whose components look like iOS on an iPhone, has 623,000 downloads a week. `@fluentui/react-components`, which we do have, has 678,000.
- **Any site can be an app there.** Since iOS 26, a site that is added to the home screen [opens as an app by default](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/).
- **It fits what we have.** A theme is about 900 lines and 8 to 10 KB zipped, and a page only loads the one that it uses.

**Against it, or at least different from the other five:**

- **Apple has no web framework.** The others have published source to compare with. Here it is the guidelines of Apple and what other people made from them.
- **Apple changes it often.** The whole look was new in iOS 26, and iOS 27 already adjusted it.
- **It looks out of place elsewhere.** Material and Bootstrap are used on every device. This one is for the iPhone and the iPad, so an app has to be able to choose a theme by device.

## What others do

Read in the published packages in December 2026.

|                        | Framework7 9.4.0 | Konsta UI 5.6.0 | Ionic 9.1.2                                                                                                       |
| ---------------------- | ---------------- | --------------- | ----------------------------------------------------------------------------------------------------------------- |
| Look                   | iOS 26           | iOS 26          | Before iOS 26. The newer one is [asked for](https://github.com/ionic-team/ionic-framework/issues/30466), and open |
| Also Material          | Yes              | Yes             | Yes                                                                                                               |
| Chooses by device      | Yes              | The app does it | Yes                                                                                                               |
| License                | MIT              | MIT             | MIT                                                                                                               |
| Downloads a week       | 34,000           | 34,000          | 623,000                                                                                                           |
| Matches our components | Nearly all       | More than half  | About two thirds                                                                                                  |

**Framework7 is what we compare with,** as `Show original` in the playground. It has the current look, and also what iOS itself does not have, such as a tree, a table and an accordion. Where it and [the guidelines of Apple](https://developer.apple.com/design/human-interface-guidelines/) differ, Apple is right. We take values and write down the version, and do not copy code.

## Which look

**The current one, with glass.** Apple let an app keep the older look for a year, and [no longer does for apps made for iOS 27](https://developer.apple.com/documentation/bundleresources/information-property-list/uidesignrequirescompatibility). So a theme with the older look would be out of date on the day it is finished.

- **Glass is only for what floats:** bars, menus, popovers, sheets and toasts. Apple says so too. Fields, cards, lists and tables are solid.
- **Safari cannot bend the light** at the edge of the glass, as iOS itself does. [Its bug](https://bugs.webkit.org/show_bug.cgi?id=245510) is open since 2022. We use blur, a light edge and a shadow, as Framework7 does. It is close, and not the same.
- **Buttons are capsules,** 44 pixels high, and text is 17 pixels. Both are the defaults of Apple.
- **Groups are white cards on a gray page.** We have both colors already: `surface` is the gray page, and `surface-raised` the white groups. In dark they are black and dark gray.

## Accessibility

The colors of iOS are too light for our tests. As in the other themes, accessibility wins, and here Apple helps: it publishes a second set for people who turn on more contrast.

| Pair                                  | Standard color | Ratio | Ours                | Ratio       |
| ------------------------------------- | -------------- | ----- | ------------------- | ----------- |
| White text on the blue button         | `#0088ff`      | 3.5   | `#1e6ef4`           | 4.6         |
| White text on the red button          | `#ff383c`      | 3.6   | `#e9152d`           | 4.6         |
| Blue text on a dark card              | `#0091ff`      | 5.3   | The same            | 5.3         |
| The green of a switch beside the page | `#34c759`      | 2.2   | Green, with an edge | 3.0 or more |

- **Blue text on the gray page needs a little more:** `#1e6ef4` only has 4.1 there, and needs 4.5.
- **Text on glass has the full text color.** Black text can be read over any content when white glass covers at least 46%, and white text when dark glass covers 61% or more. Gray or blue text would need glass that is nearly solid. So a chosen tab also gets a shape behind it, and not only a color. A test calculates this.
- **The reader can turn glass off in iOS, but Safari does not tell the page.** It does tell when somebody asks for more contrast, and then our glass is solid. A page gets a variable to do it too.
- **No motion of the glass** for a reader who has asked for less.

## What a theme alone does not solve

Measured in Safari's engine at the size of an iPhone, and read in our source. The first two are faults in **all** themes today, also for a Material app that somebody opens on an iPhone.

1. **The page zooms in when a field gets the focus,** when its text is smaller than 16 pixels. This happens in Fluent, and with small fields in Bootstrap. Both have 14 pixels.
2. **Nothing keeps away from the edges of the screen.** An installed app can use the whole screen, and then our app bar is under the clock, and a drawer, a toast or a dialog can be under the line at the bottom.
3. **There is no bar with tabs at the bottom.** It is how nearly every app on a phone is used. `PLAN.md` has it under "Only when someone asks", as bottom navigation. Material 2 and 3 have it too.
4. **Nothing chooses a theme by device,** or explains how to make an installed app.

## The components

| Look like iOS itself                                                                                         | Made from its parts, because iOS has none                                                             |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Button, text field, textarea, switch, slider, progress, dialog, menu, popover, list, badge, divider, app bar | Checkbox and radio group: the round mark of a list in edit mode                                       |
| Drawer: from the bottom it is a sheet, with large corners                                                    | Tabs and toggle group: the segmented control                                                          |
| Calendar and date picker: the calendar of iOS                                                                | Accordion, tree and navigation: rows of a list with an arrow                                          |
| Select: a button with a menu, and a mark at what is chosen                                                   | Table and data grid: a white group with thin lines                                                    |
| Combobox: a search field with a list                                                                         | Alert, toast, tooltip, chip, avatar, skeleton, card, breadcrumb, pagination, button group, file field |

**The features stay ours,** as everywhere. So a time picker is not a wheel that turns, and a calendar works as it does in the other themes.

## Steps

Each step ends with something that works, with tests, and is its own pull request.

1. **Two faults on an iPhone, in all themes.** Fields have at least 16 pixels of text on a touch screen, and the app bar, drawer, toast and dialog keep away from the edges with `env(safe-area-inset-*)`. This is worth doing without the rest of this plan.
2. **A trial of the look:** button, text field, switch, list, dialog, menu and app bar, light and dark, in the playground. It decides how strong the glass is, and whether the contract needs more variables. **The maintainer looks at it before the rest is built,** on a computer. So `demo/phone/` shows a small app in a drawing of an iPhone, with its clock and the line at its bottom, beside the same app in Material 3.
3. **All other components,** the color themes light, dark and vibrant, Framework7 beside ours in the playground, and the theme in every test that runs through all themes. The guides and `THEME-CONTRACT.md` follow.
4. **The bar with tabs,** `<cuttle-tab-bar>`, in all six themes. It has [its own short plan](tab-bar.md), because it is a new component: what it does with a badge, with more than five tabs, and on a wide screen.
5. **For installed apps:** a guide, and a small example app on the site to add to the home screen. It has the iOS theme on an iPhone and Material 3 on Android, from the same code. A page only loads the theme that it shows.

It is done when it passes the completion gate in `AGENTS.md`, and also:

- The example app works in the frame of an iPhone in the playground, in light and dark
- Nothing in it is under the clock or the line at the bottom, and no field makes it zoom

**Nobody here has an iPhone to try it on.** So the documentation says that it was only tried in the engine of Safari on a computer, and `docs/review.md` asks somebody who has one to look at the edges, the keyboard, zooming, and how smoothly it scrolls with glass.

## Not in this plan

- **What iOS does beyond the look:** going back by swiping, pulling down to load again, large titles that shrink, wheels to choose a time, and dragging a sheet to another height. Each can become a feature later, for all themes
- **The font and the symbols of Apple.** The font is on every iPhone, and a page only has to ask for it with `system-ui`. Its license does not let us ship it, so other devices show their own font. We have no icon set in any theme, and do not use SF Symbols
- **The older look,** as a second theme. Somebody can make it from ours, with other corners and solid bars
- **macOS.** It has the same design, but other sizes

## Risks

| Risk                                                                | Response                                                                                                                                                             |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| It is close, but feels wrong to somebody who knows the iPhone well  | The trial in step 2 comes before most of the work, beside Framework7                                                                                                 |
| Apple changes the look again in 2027                                | The theme says which version it follows. Glass, corners and sizes are in one place                                                                                   |
| Blur makes scrolling slow                                           | Glass only on what floats, and never one inside another. A variable turns it off                                                                                     |
| Installed apps differ between versions of iOS, and get new faults   | For example, [iOS does not always give the whole screen](https://bugs.webkit.org/show_bug.cgi?id=306465) to an app that asks for it. A page can set the edges itself |
| Our tests use the engine of Safari on Linux, which is not an iPhone | They find most faults, but not those of the edges and the keyboard. A list of what to try by hand                                                                    |
| Framework7 has one main author                                      | It is only what we compare with. We do not depend on it                                                                                                              |

## What step 1 showed

- **One variable for each edge:** `--cuttle-safe-top`, `--cuttle-safe-bottom` and `--cuttle-safe-inline`. Without them the phone says how much. A page can set them, and so can the playground, to show a phone on a computer.
- The app bar and the drawer go up to the edge, and only what is in them keeps away. So there is no strip in another color behind the clock.
- Popups keep away too, not only the four components that we expected: a menu near the bottom would be under the line there.
- The larger text in fields is for every touch screen, and not only for an iPhone. CSS cannot tell them apart in a way that our tests can check, and it helps there too.

## What the trial showed

- **The contract needs no new variable for a theme.** The two colors for the page and its groups were there. One variable is for a page: `--cuttle-glass` says how much of the color is left in glass, and `100%` turns it off.
- **Glass is a little less clear than in Framework7:** 70% of the color is left in a button of the app bar, 80% in a menu and 85% in a dialog. Their text is then readable on top of black and of white, which a test checks.
- **The switch is green, also with another main color,** as in iOS. With an `intent` it has that color.
- **A field stands by itself,** with an edge. In iOS it is a row in a group. Without an edge nobody could see where it is with a contrast of 3:1.
- **Buttons in a colored app bar are that color, a bit darker.** White glass made their white text unreadable.
- **Not decided yet:** whether the switches and fields should have a lighter edge, closer to an iPhone, and less contrast than WCAG AA asks for. Proposed: no.

## What the other components showed

- **Tabs and toggle buttons are the segmented control.** The tabs are as wide as the screen on a phone. Of toggle buttons several can be chosen, which iOS does not have. Each then gets its own white shape.
- **The table and the data grid have smaller corners than a list,** 16px, because their rows can be low.
- **The spinner has the eight spokes of iOS.** A reader who asks for less motion gets the ring of the other themes.
- **What scrolls under an app bar is hidden up to its lower edge.** It faded out earlier at first, and then a title could be seen behind the text of the bar.
- **Framework7 has no alert, navigation, pagination or file field.** Those are made from the rows, colors and corners of the others.

## Decided

1. **The look is the current one, with glass.**
2. **The bar with tabs** is part of this, for all themes. It was under "Only when someone asks". An app on a phone hardly works without it.
3. **The name** is `ios`, as in Ionic, Framework7 and Konsta.
4. **It is judged on a computer,** beside Framework7, because there is no iPhone to try it on.
