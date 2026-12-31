# The Ribbon

`<cuttle-ribbon>` has tabs with groups of commands under them, at the top of an app. It is for an app with so many commands that a title bar has no room for them, and takes the place of `<cuttle-app-bar>`. The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=ribbon) has live examples of everything on this page.

```html
<cuttle-ribbon label="Station report">
  <span slot="title">Station report</span>
  <cuttle-button slot="end" intent="primary">Share</cuttle-button>

  <cuttle-ribbon-tab value="home" label="Home">
    <cuttle-ribbon-group label="Clipboard">
      <svg slot="icon">…</svg>
      <cuttle-ribbon-item large id="paste"><svg slot="start">…</svg>Paste</cuttle-ribbon-item>
      <cuttle-ribbon-item description="Ctrl + X"><svg slot="start">…</svg>Cut</cuttle-ribbon-item>
      <cuttle-ribbon-item description="Ctrl + C"><svg slot="start">…</svg>Copy</cuttle-ribbon-item>
    </cuttle-ribbon-group>
  </cuttle-ribbon-tab>
  <cuttle-ribbon-tab value="insert" label="Insert">…</cuttle-ribbon-tab>
</cuttle-ribbon>

<script type="module">
  import "cuttle-ui/ribbon.js";

  document.querySelector("#paste").addEventListener("click", () => editor.paste());
</script>
```

- **A command sends a `click`,** as every button. For one that is on or off, your page sets `active`.
- **`description` is for its tooltip,** such as its shortcut. When only the icon shows, the tooltip also has the name.
- **Give every group an icon** in its slot `icon`. It shows when there is no room for the group, and it becomes one button.
- **Keep it small:** up to seven tabs, and three to five commands in a group. An app with few commands is better with an app bar or a [toolbar](./frameworks.md).

## What goes in a group

A small command has its icon beside its text, and three of them lie under each other. One with `large` is as high as the group.

A command that opens a menu is the trigger of that menu, and gets an arrow by itself:

```html
<cuttle-menu>
  <cuttle-ribbon-item slot="trigger" large><svg slot="start">…</svg>Paste</cuttle-ribbon-item>
  <cuttle-menu-item value="text">Paste as text</cuttle-menu-item>
  <cuttle-menu-item value="picture">Paste as a picture</cuttle-menu-item>
</cuttle-menu>
```

Fields and commands with only an icon go in a `<div>`, which is a row. Two rows lie under each other. The fields are extra small by themselves:

```html
<cuttle-ribbon-group label="Text" more-label="All about the text">
  <div>
    <cuttle-select aria-label="Font" value="inter" style="width: 116px">…</cuttle-select>
    <cuttle-select aria-label="Size" value="14" style="width: 78px">…</cuttle-select>
  </div>
  <div>
    <cuttle-ribbon-item aria-label="Bold" active><svg slot="start">…</svg></cuttle-ribbon-item>
    <cuttle-ribbon-item aria-label="Italic"><svg slot="start">…</svg></cuttle-ribbon-item>
  </div>
</cuttle-ribbon-group>
```

`more-label` gives the group a button in its corner. It sends `cuttle-more`, so that your page can open a dialog with everything about it.

## In a narrow window

The groups get smaller by themselves, from the last to the first. First the texts of their small commands go, and then a group becomes one button that opens it. The ribbon stays as high as it was. A group with `keep` is the last to get smaller, so use it for what your readers need most.

On a phone, the title goes when it is beside the tabs. What is in `quick` and `end` stays.

## Three heights

| `layout` | What shows                                                                           |
| -------- | ------------------------------------------------------------------------------------ |
| `full`   | Everything. This is the default                                                      |
| `line`   | One line. Large commands keep their text, and small ones are icons with a tooltip    |
| `tabs`   | Only the tabs. A press on one shows its commands over the page, until a press beside |

The reader goes to only the tabs, and back, with the button at the end, with a double press on a tab, or with Ctrl + F1. Save what they chose:

```js
ribbon.layout = localStorage.getItem("ribbon") ?? "full";
ribbon.addEventListener("cuttle-layout", ({ detail }) => {
  localStorage.setItem("ribbon", detail.layout);
});
```

`title-above` gives the title a row of its own above the tabs, together with `quick` and `end`.

## A tab for what is chosen

A tab with `context` is only there while it is useful, such as for a chart that the reader has chosen. It has a color of its own. Show and hide it with `hidden`:

```html
<cuttle-ribbon-tab value="chart" label="Chart" context hidden>…</cuttle-ribbon-tab>
```

```js
page.addEventListener("choose", ({ detail }) => {
  chartTab.hidden = detail.kind !== "chart";
});
```

The reader stays in the tab where they are. To bring them to the new one, set `ribbon.value = "chart"`. When a tab goes away that they were in, the first one shows.

When the reader chooses another tab, the ribbon sends `cuttle-tab`, with its `value`. It is not `change`, because that also comes from the fields in the ribbon.

## With the keyboard

| Key                     | What it does                                                    |
| ----------------------- | --------------------------------------------------------------- |
| Left and right          | On the tabs: the next one. On the commands: through all of them |
| Ctrl with left or right | To the next group                                               |
| Home and End            | To the first and the last                                       |
| Down on a tab, or Enter | To its commands                                                 |
| Tab                     | Out of the commands. In a field, to the command after it        |
| Escape                  | Closes a group, or the commands over the page                   |
| Ctrl + F1               | Only the tabs, and back, while the focus is in the ribbon       |

A field that needs its arrow keys keeps them, and Tab leaves it. A select, a checkbox, a switch and a file field do not need left and right, so these go on there.

There are no letters with Alt, as in Office: browsers use some of those themselves. Add your own shortcuts in your page, and say them with `description`.

## Another language

The texts are yours, except for those of the button at the end:

```js
ribbon.labels = { hide: "Skjul kommandoene", show: "Vis kommandoene" };
```

## Its look

The sizes and colors come from the theme. These parts are for your own CSS:

```css
cuttle-ribbon::part(commands) {
  background: whitesmoke;
}
cuttle-ribbon::part(tab-context) {
  font-style: italic;
}
```

The playground lists all of them, under the examples.
