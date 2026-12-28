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

One framework for each person works best: someone who uses it every day sees what others miss. A framework takes the 16 components in two colors.

These need only one person each, in any theme:

- **A phone:** the menus, selects and dialogs, by touch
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
- **Material 3 has no original** for the alert, toast, badge, card and tooltip, because its library for the web does not have them.

## Accessibility

Automatic tests cover contrast, names and roles, but they do not replace a person. Nobody has tried these two yet, so they matter most.

**With a screen reader,** such as NVDA, Narrator or VoiceOver:

- Is every form field read with its label, its help text and its error?
- Does a select say which option is chosen, and does a menu say that it has a submenu?
- Is the title read when a dialog opens, and does the focus go back when it closes?
- Are toasts read when they appear?

**With high contrast on Windows** (Settings > Accessibility > Contrast themes):

- Can you see the edges of every control?
- Can you see where the keyboard focus is?
- Can you tell what is checked, chosen or disabled?
