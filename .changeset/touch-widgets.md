---
"cuttle-ui": minor
---

**Four widgets for a finger.** All of them also work with a mouse, a keyboard and a screen reader:

- `<cuttle-swipe>`: a row with buttons behind it, for a finger that goes to the side. With `full-swipe` one of them happens at once when the row goes all the way. A menu with three dots has the same buttons for everybody else.
- `<cuttle-refresh>`: pull a list down to load it again. The page listens to `cuttle-refresh`, and sets `loading` to false when it is done.
- `<cuttle-sheet>`: a sheet at the bottom of a page that stops at some heights, while the page beside it stays usable.
- `<cuttle-carousel>`: pictures or cards beside each other, one at a time or several. It never moves by itself.

**A menu can come from the bottom of the window,** with `from-bottom="phone"` or `from-bottom="always"`. With `hold-for` it opens when a reader holds something down.
