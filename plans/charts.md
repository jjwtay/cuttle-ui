# Plan: charts

Status: **built.** How close the charts look to those of the frameworks still waits for a review by the maintainer.

Four widgets that show numbers: a sparkline, a meter, a chart and a donut. They are for the charts that most apps need, and not for exploring data.

## What others do

Read in their documentation and packages in December 2026.

|                   | Charts                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MUI X Charts 9.20 | For React. Free: bars, lines, areas, pie, dots, radar, sparkline, gauge. [Paid](https://mui.com/x/react-charts): heatmap, funnel, Sankey, candlestick, zoom, export |
| Fluent charts 9.3 | [Many for React](https://cdn.jsdelivr.net/npm/@fluentui/react-charts@9.3.13/README.md). Only a donut and bars that lie down as web components                       |
| shadcn/ui         | [Recharts with its own look](https://ui.shadcn.com/docs/components/chart), for React, with five colors                                                              |
| Bootstrap 5.3     | None. Its [example of a dashboard](https://getbootstrap.com/docs/5.3/examples/dashboard/) uses Chart.js                                                             |
| iOS               | [Guidelines](https://developer.apple.com/design/human-interface-guidelines/charts). Framework7 9.4 has an area chart, a pie and a gauge, without ARIA               |
| Material 3        | None that we found                                                                                                                                                  |
| Web Awesome 3.16  | [Chart.js in web components](https://webawesome.com/docs/components/chart), and a sparkline. Only in its paid version                                               |

## An engine, or our own

**Our own drawing in SVG, with the math of d3.** Sizes are zipped, for a line and a bar chart with axes, a legend and a tooltip.

| Engine              | Size   | Why not                                                                      |
| ------------------- | ------ | ---------------------------------------------------------------------------- |
| d3-shape, d3-array  | 7 KB   | We use it. It is only math, so the look and the parts stay ours              |
| uPlot 1.6           | 23 KB  | Canvas: a theme cannot reach it with CSS, and a screen reader sees nothing   |
| TanStack Charts 1.7 | 57 KB  | Good, and in SVG. But 1.0 is from October 2026, and its markup would be ours |
| Chart.js 4.6        | 66 KB  | Canvas                                                                       |
| Observable Plot 0.6 | 94 KB  | Made for exploring data                                                      |
| ECharts 6.1         | 184 KB | Brings its own look                                                          |
| AG Charts 15        | 275 KB | Canvas, and many kinds are paid                                              |

**SVG is fast enough.** A line of 1,000,000 points took about one frame in all three browsers, when only what each pixel needs was drawn. All 100,000 points of a line took 28 to 111 ms, and 5,000 separate dots 26 to 47 ms.

## The widgets

| Widget               | What it shows                                                            | Needs              |
| -------------------- | ------------------------------------------------------------------------ | ------------------ |
| `<cuttle-sparkline>` | Where a number is going, as a line, an area or bars, without axes        | Nothing            |
| `<cuttle-meter>`     | A value in a range, as a bar or an arc, with limits. Or a bar with parts | Nothing            |
| `<cuttle-chart>`     | Lines, areas, bars and dots, also together, beside or on each other      | d3-shape, d3-array |
| `<cuttle-donut>`     | Parts of a whole, as a donut or a pie                                    | d3-shape           |

Every chart has a name for a screen reader, works with the arrow keys, and says its values. What is only seen by pointing at it is also in a table or in a text.

## The colors of series

The intents cannot be the colors of a series: six of them were checked in all six themes, light and dark, and every set has colors that look too alike. So a color theme sets eight more, `--cuttle-color-series-1` to `-8`.

- **The first one is close to the main color of the theme.**
- **Each has 3:1 with the surface.** Neighbors, and any two of the first three, also look different with a color blindness. A test checks both.
- **A series keeps its color** when another one is hidden. A ninth has the first color again, so an app puts small ones together before that.
- The library has a default for them, so that a color theme from before keeps working.

## Decided by the maintainer

1. **d3 is an optional dependency,** and not bundled. Who uses a chart installs it and adds it to the import map. Each widget that needs it is clearly marked.
2. **Eight colors for series** are in the theme contract.
3. **All that the drafts show stays:** the three kinds of sparkline, the bar, the arc and the bar with parts, and the pie beside the donut.
4. **Names are in a legend,** where the reader can hide a series. An app can put them at the end of the lines.
5. **Patterns** always show in high contrast mode. In other cases an app can turn them on.
6. **Small parts of a donut all show.** An app can let them go together as "Other".

## Steps

All of them are done.

1. The eight colors, in every color theme, with their test
2. The sparkline
3. The meter
4. The optional dependency and its marks, and the chart: lines and areas, bars, dots, the legend, the box with values, the keyboard and the table
5. The chart follows the player
6. The donut

## Not in this plan

- **A heatmap** comes later. It needs colors from light to dark
- **Only when someone asks:** radar, funnel, Sankey, treemap, candlestick, Gantt, a network, zooming in and saving as a picture
- **Not planned:** maps, 3D, and two scales for values in one chart, because where the lines cross then means nothing
