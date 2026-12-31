---
"cuttle-ui": minor
---

A new component, `<cuttle-chart>`: lines, areas, bars and dots, also together, beside or on each other. The reader hides series in the legend, sees the values with the mouse, a finger or the arrow keys, and gets a table of everything. It can follow the player. It needs `d3-shape` and `d3-array`, which are optional peer dependencies: an app that shows a chart installs them, and without a build step adds them to its import map. Everything else works without them.
