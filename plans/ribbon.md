# Plan: a ribbon

Status: **built.** The [guide](../docs/ribbon.md) says how to use it. What differs from this plan is at the end.

Tabs with groups of commands under them, at the top of an app, as in Office. For apps with so many commands that a title bar has no room for them, it takes the place of `<cuttle-app-bar>`.

## What others do

Read in their documentation and source in December 2026. "Not found" means in the pages that we read.

|                       | Syncfusion                                | Smart UI            | DevExpress for Blazor               | Telerik for ASP.NET              |
| --------------------- | ----------------------------------------- | ------------------- | ----------------------------------- | -------------------------------- |
| License               | Paid, free for small companies            | Paid                | Paid                                | Paid                             |
| A web component       | No                                        | Yes                 | No                                  | No                               |
| Sizes of a command    | Large, medium, small                      | Five                | Not found                           | Large, medium, small             |
| One line              | Yes                                       | Not found           | Not found                           | Not found                        |
| Only the tabs         | Yes                                       | Yes                 | Not found                           | Yes                              |
| In a narrow window    | Commands shrink, then groups open a popup | Groups open a popup | Groups open a popup, from the right | Commands shrink, then the groups |
| Tabs that come and go | Yes                                       | Not found           | Yes                                 | Yes                              |

- **We found no web component for it that is clearly free.** Smart UI is paid. jQWidgets documents one too, and we did not check its license. DHTMLX has a ribbon under the GPL, without tabs.
- **None in** Kendo UI, DevExtreme, UI5 Web Components, Web Awesome, or the source of Fluent 9. Material, Bootstrap and shadcn/ui have none either.

**What [Microsoft asks for](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-ribbons),** in a guide from the time of Windows 7:

- A ribbon is for programs that make or show documents. A small app is better with one toolbar.
- At most seven tabs, and better four. At most seven groups in a tab, with three to five commands each.
- No other menu bar or toolbar beside it.
- It starts open, and remembers when the reader has made it smaller.
- The button in the corner of a group opens a dialog, and never does something by itself.

## What it looks like in a page

```html
<cuttle-ribbon label="Station report" value="home">
  <cuttle-menu slot="start">…</cuttle-menu>
  <span slot="title">Station report</span>
  <cuttle-button slot="end" size="extra-small" intent="primary">Share</cuttle-button>

  <cuttle-ribbon-tab value="home" label="Home">
    <cuttle-ribbon-group label="Clipboard">
      <svg slot="icon">…</svg>
      <cuttle-ribbon-item large>
        <svg slot="start">…</svg>
        Paste
        <cuttle-menu slot="menu">…</cuttle-menu>
      </cuttle-ribbon-item>
      <cuttle-ribbon-item><svg slot="start">…</svg>Cut</cuttle-ribbon-item>
      <cuttle-ribbon-item><svg slot="start">…</svg>Copy</cuttle-ribbon-item>
    </cuttle-ribbon-group>
  </cuttle-ribbon-tab>
</cuttle-ribbon>
```

## What it does

**Three heights,** with `layout`. The reader can go to only the tabs, and back, with a button at the end or by pressing a tab twice.

| `layout` | What shows                                                                                            | Height in the draft |
| -------- | ----------------------------------------------------------------------------------------------------- | ------------------- |
| `full`   | Large commands with their text below, and up to three small ones above each other. Groups have a name | 131 to 150px        |
| `line`   | One line. Large commands keep their text, and small ones are icons with a tooltip                     | 73 to 92px          |
| `tabs`   | Only the tabs. Pressing one opens its commands over the page, until the reader presses elsewhere      | 35 to 42px          |

Our app bar is 48 to 64px high today, and has no commands under it.

- **The title is in the row of the tabs,** so that it needs no row of its own. A page that wants it above them, as in Office, asks for that with `title-above`. The draft shows both.
- **In a narrow window** the groups get smaller by themselves, from the end to the start: first the texts of the small commands go, and then the group becomes one button that opens it. A group with `keep` is the last to go. What still does not fit scrolls. On a phone the title goes too.
- **Tabs that come and go:** a tab with `context` is for what is chosen, such as a chart, and has a color of its own. The app shows it with `hidden`, and the reader stays in the tab where they are.
- **In a group** goes also something else than a command: a select, a toggle group, or a few pictures to choose from.
- **The button in the corner** of a group is there when the page listens to it, with `more-label`.

## API

| Tag                     | Properties                                | Slots                                                                     |
| ----------------------- | ----------------------------------------- | ------------------------------------------------------------------------- |
| `<cuttle-ribbon>`       | `label`, `value`, `layout`, `title-above` | The tabs, `start`, `title`, `quick` for a few icons, and `end`            |
| `<cuttle-ribbon-tab>`   | `value`, `label`, `context`, `disabled`   | The groups                                                                |
| `<cuttle-ribbon-group>` | `label`, `keep`, `more-label`             | The commands, and `icon` for when it is one button                        |
| `<cuttle-ribbon-item>`  | `large`, `active`, `disabled`             | The text, `start` for its icon, `menu`, and `description` for its tooltip |

| Event                         | When                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| `change`                      | The reader has chosen another tab                                                          |
| `cuttle-layout`               | The reader has made it smaller or larger. `detail.layout` is for the app to save. New name |
| `cuttle-more`                 | The button in the corner of a group. Comes from the group. New name                        |
| `cuttle-open`, `cuttle-close` | A group that is one button opens or closes                                                 |

A command sends a `click`, as every button.

## Keyboard and screen reader

- **Tabs** are those of the W3C, as in `<cuttle-tabs>`: arrows go through them, and Tab goes to the commands.
- **The commands** are one [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/), with a named group for each group. Left and right go through all of them, and ctrl with an arrow to the next group, as in [Office on the web](https://support.microsoft.com/en-us/office/use-the-keyboard-to-work-with-the-ribbon-954cd3f7-2f77-4983-978d-c09b20e31f0e).
- **A field keeps its arrow keys.** The W3C advises against fields in a toolbar for this reason, and a ribbon needs them. So Tab leaves a field and goes to the next command, as in Office on the web. A select only needs up and down, so left and right go on there.
- **Ctrl + F1** goes to only the tabs, and back, while the focus is in the ribbon.
- **Escape** closes a group, or the commands over the page.
- **No letters with Alt.** Browsers use Alt + F, E and D themselves, and an app cannot take them back everywhere. An app can add its own shortcuts, and say them in the tooltip.

## The look

**No framework has one for the web,** so nothing can be compared with an original. Each is made from its own tabs, buttons and surfaces:

| Theme      | Tabs                              | Commands                                          |
| ---------- | --------------------------------- | ------------------------------------------------- |
| Fluent     | A line under the current one      | On a white card with round corners, as in Office  |
| Material 2 | Capitals, with a line             | On the same paper, with a shadow under all of it  |
| Material 3 | Its line                          | On a raised surface with large corners            |
| Bootstrap  | Its tabs, joined to what is below | Lines between the groups                          |
| shadcn/ui  | Its gray group of tabs            | Lines between the groups, and gray for what is on |
| iOS        | The segmented control             | On a white card with very large corners           |

**A small command is 24px high,** so it needs what [the skinny bars](bars.md) bring. The select and the text field get `extra-small` here.

## Steps

1. **The ribbon with its tabs, groups and commands** in the layout `full`, with the keyboard and the screen reader, in all six themes
2. **Getting smaller by itself,** and groups that open
3. **The layouts `line` and `tabs`**
4. **Tabs that come and go, the button in the corner, and the extra small select and text field**
5. **The playground, a guide, the types for React and a changeset.** The draft goes away

It is done when it passes the completion gate in `AGENTS.md`, and also:

- Every command can be reached at a width of 320 pixels, with the mouse, a finger and the keyboard
- A tab with 40 commands gets smaller without the page jerking

## Not in this plan

- **A page behind "File",** as in Office. `start` takes a menu, or a button that opens our drawer
- **Letters with Alt**
- **A reader who moves commands around,** or makes their own tab
- **A list of pictures that opens to a larger one.** A menu or a popover does it

## Decided by the maintainer

The draft is right as it is, with all its options:

1. **The look** in each theme is that of the draft.
2. **The title** is in the row of the tabs, or above them with `title-above`. Both stay.
3. **All three heights** stay, and `full` is the default.
4. **Groups get smaller** from the end, except those with `keep`.
5. **No letters with Alt.**

## What building it showed

- **`cuttle-tab` instead of `change`.** The fields in a ribbon also send `change`, and it goes up through the ribbon. A page could not tell them from each other.
- **A menu is around its command,** with the command as its `trigger`, as everywhere in the library. The slot `menu` is not there.
- **On a phone only the title goes.** The draft also hid what is in `quick` and `end`, and then a reader could not reach it. The tabs scroll when there is no room for all.
- **The ribbon stays as high** when all its groups are one button. In the draft it became lower, and the page under it moved.
- **`extra-small` is for every field,** because they share their code. In a combobox with chips it is 26px high.
- **All groups are measured at the same time,** at each size, and only when something in them changes. So the browser lays them out twice, and not once for each group.
