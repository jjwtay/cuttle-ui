# Reviewing the Themes

The question for a review is: **would someone who knows the framework well notice that this is not the original?** Very close is the goal, not the same to the pixel.

## How to compare

1. Open the <a href="/cuttle-ui/demo/playground/index.html" target="_self">playground</a>, and choose the theme of the framework that you know best.
2. Turn on **Show original**. The component of the framework shows below ours.
3. Go through the components in the menu on the left, first in `light` and then in `dark`.
4. For each one, look at it at rest, and then:
   - move the mouse over it, and press it
   - go to it with <kbd>Tab</kbd>, and use it with the keyboard
   - look at the examples with an error, and those that are disabled
   - open the menus, selects and dialogs, and look at how they appear and leave
5. For anything that looks or feels wrong, press **Report a problem** in the title bar. It opens a form on GitHub, which needs an account, with the component, theme, color and browser filled in.

One report for each problem is easiest to follow. Small things are welcome.

## Splitting the work

One framework for each person works best: someone who uses it every day sees what others miss. A framework takes the 56 components in two colors.

These need only one person each, in any theme:

- **A phone:** the menus, selects, dialogs, drawers, sliders, and the date, period, time, date and time, and color pickers, by touch. Then everything under **Touch**, and the menus that come from the bottom
- **A screen reader:** see below
- **High contrast on Windows:** see below
- **`vibrant` and 3D (custom):** these are our own, so the question is whether they look good

## Different on purpose

Please do not report these, unless they look bad:

- **Borders of form fields and focus rings are stronger** than in Material 2, Bootstrap and shadcn/ui, because the originals have too little contrast.
- **Some text colors are darker**, such as `warning` and `info`, for the same reason.
- **Every theme has every variant, intent and size**, also where the framework does not. The original then shows only what it has. For example, Bootstrap has no soft button.
- **Every theme can do the same.** Menus have submenus in Bootstrap too, for example.
- **Icons in alerts** are our own.
- **Many components have no original** in some frameworks. Then **Show original** says so, and ours is made from the parts that the framework does have. Material 3 has the most of these, because its library for the web is small.
- **Our calendar** has its month on the left, with the arrows beside each other on the right, in every theme. The month is a button that opens a list of years.
- **iOS has switches and fields with an edge,** and a blue that is a bit darker. Its own have too little contrast.
- **A time** is chosen from tiles in every theme, and on a phone on wheels, as on an iPhone. A page can choose another design.
- **A color** is chosen in the same way in every theme, with an area as the standard. Only the corners differ. A page can choose another design.
- **The tab bar** always shows the text of every tab. In Material 2 only the current one has it, unless the app asks for all.
- **The toolbar at a side** is our own in Bootstrap and iOS. In Material 3 it is the floating one, which the library for the web does not have.
- **What a finger moves** is almost the same in every theme, because few of the frameworks have it: the swiped rows, the sheet, the carousel, pulling to load again, and a menu from the bottom.
- **The player** has no original anywhere. It is made from the buttons, the fields, the menus and the slider of each framework.
- **The ribbon** has no original on the web. It is made from the tabs, the buttons and the surfaces of each framework.
- **Letters in a gray avatar** are dark in Material 2, where the original has white ones that are hard to read.

## Accessibility

Automatic tests cover contrast, names and roles, but they do not replace a person. Nobody has tried these two yet, so they matter most.

**With a screen reader,** such as NVDA, Narrator or VoiceOver:

- Is every form field read with its label, its help text and its error?
- Does a combobox say how many it found, and which option is current?
- Does a select say which option is chosen, and does a menu say that it has a submenu?
- Is the title read when a dialog opens, and does the focus go back when it closes?
- Are toasts read when they appear?
- Can you choose a day in the calendar with the arrow keys, and is each day read in full?
- Does a slider say what it is, and its value with its unit?
- In a color picker, do you hear how strong and how bright a color is when you go through the area with the arrow keys? Does each ready color say its name?
- Does a row of a tree say its level, whether it is open and whether it is checked? Do you hear when its rows are loading, have come or could not be loaded?
- Does a cell of a data grid say its column, its row and its text when you go through it with the arrow keys? Do you hear how many rows there are?
- Does a toolbar say its name and that it is one, and do the arrow keys go through it?
- Does a player say its time in words on its three sliders, is it quiet while it plays, and do you hear the time when it pauses?
- In a ribbon, do you hear the name of a group when you go into it, and the name of a command that only shows an icon? Is it clear that a group has become one button?
- Does a tab bar say which page you are on, and what its numbers and dots mean?
- In a list with rows to swipe, is each row read once, and do you find the button with the three dots?
- In a chart, do the arrow keys go from row to row, and do you hear what the row is about and all its values? Is it clear that the button at the top shows a table?
- In a donut, do the arrow keys go from part to part, with the value and the share of each? Do you find the same in the legend?
- Do a meter and a sparkline say what they show in one sentence?
- Do you hear that a list loads again, and when it is done?
- Does a carousel say its name, and which of its pictures is there?
- Do you hear when a data grid is loading rows from a server, how many there are, and what went wrong?
- Does Alt with the left arrow on a header of a data grid make a column narrower, without the browser going back a page?
- Does Alt with Shift and an arrow on a header move the column, and do you hear its new place?

**On an iPhone,** which nobody here has. Open the playground in Safari, and add it to the home screen:

- Does the page stay as it is when you press a field, without zooming in?
- Is anything under the clock, or under the line at the bottom, such as a drawer, a toast or an open list?
- Does it still fit when the keyboard is open, and when you turn the phone on its side?
- Is the tab bar at the bottom again after you typed in a field and closed the keyboard? In iOS 26 some pages had their bars in the wrong place then.
- Do rows, sheets, the carousel and a pulled list follow your finger smoothly, and does the page still scroll when you start on them?
- Does swiping a row from the edge of the screen go back a page instead? Then we need more room there.
- Does holding a picture down open our menu, and not the one of the phone?
- In the example "Moving rows" of the data tree, does a row come along after you hold it for a moment, without the page scrolling or text being selected? Does it still do that after you hold it over the pages? Does its menu open when you let go without moving?
- With the theme iOS: does it look like the other apps on your phone, and does it scroll smoothly with a menu or a dialog of glass open?

**With high contrast on Windows** (Settings > Accessibility > Contrast themes):

- Can you see the edges of every control?
- Can you see where the keyboard focus is?
- Can you tell what is checked, chosen or disabled?
- Can you read what is chosen, such as a day, a page, a chip and a row of a list?
