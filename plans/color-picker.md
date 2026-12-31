# Plan: a color picker

Status: **built.** The maintainer chose from a draft with all six designs: "keep all". They could look at the finished ones in the playground, and approved them. A real phone and a screen reader are not tested yet.

```html
<cuttle-color-picker label="Color of the line" value="#2885fd"></cuttle-color-picker>
<cuttle-color-panel color-view="shades" value="#2885fd"></cuttle-color-panel>
```

The first is a field, to type a color or to choose one from a popup. The second is what is in that popup, for a page that wants it open, or in a popover of its own.

## The designs

| `color-view` | What it is                                                             | Where others have it                    |
| ------------ | ---------------------------------------------------------------------- | --------------------------------------- |
| `area`       | Every strength and brightness, with a slider for the hue. The standard | Ant Design, Mantine, Shopify, SAP Fiori |
| `swatches`   | A few ready colors, or those of the page                               | Elastic, Mantine, calendars and notes   |
| `shades`     | Families of colors, each from light to dark                            | Tools to design with a palette          |
| `grid`       | Many colors at once                                                    | The iPhone, office programs             |
| `wheel`      | All hues in a circle                                                   | The Mac, Blender                        |
| `sliders`    | Red, green and blue, with their numbers                                | The iPhone, SAP Fiori                   |

They are the same on a phone, because all of them work by touch.

## What they share

- **The value is always a code** such as `#2885fd`, as in the color field of a browser. With `alpha` it can be `#2885fd80`. A page can set it to every color that CSS knows, and a reader can type those too.
- **Opening one never changes the value.** Without a value, nothing is marked until the reader chooses.
- **Gray, white and black keep their hue.** Else the slider of the hue would jump to red on the way through the dark colors.
- **`input` while a reader drags, and `change` when they let go.** So a chart can follow, and a server hears it once.
- **What closes it** is Enter, Escape or a press outside of it. In the designs `swatches` and `grid`, a press on a color is all there is to do, so that closes it too, unless there is an opacity to choose.
- **The colors of the page** in `swatches` replace ours in that design. Under the area, the wheel and the sliders they are more to choose from.

**Keyboard and screen reader:** the ready colors are a list that the arrow keys go through in four directions, and each has a name. The area and the wheel are two sliders each for a screen reader, one for each direction, and the arrow keys go in both. With Shift they go ten times as far.

## Decisions

- **Two components,** as the calendar and the date picker are. A small button with a color is a popover with the panel in it, so there is no third one.
- **The color fields and the sliders are not mirrored** in a language that is written from right to left, as in programs to draw with. The lists of ready colors are.
- **Our ready colors are calculated** in OKLCH, so that each row looks equally light. They are nobody's palette.
- **Colors stay what they are in high contrast mode,** because they are what it is about. Lines around them and what is chosen have the colors of the system.
- **All texts are in the property `labels`,** as in the player and the data grid: there are too many for attributes.
- **No custom events of its own,** besides `cuttle-open` and `cuttle-close` as in the other fields. A page can listen to `input` and `change`.

## Not in this plan

- **Taking a color from the screen in every browser.** Only Chrome and Edge can do it, so only there is a button for it
- **Values in other forms,** such as `rgb()` or `oklch()`. A page can calculate them from the code
- **Gradients,** and colors outside of what every screen can show
- **Remembering the last colors.** A page can give them with `swatches`
