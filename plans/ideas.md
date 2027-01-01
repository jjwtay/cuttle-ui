# Ideas for more widgets

Status: **a list to choose from, and not a plan.** Nothing in it is decided. A widget that is chosen gets its own plan first.

It compares Cuttle with 27 other UI libraries, on 2027-01-01. The numbers say how many of the 27 have a widget. They come from the names of the folders in the published source, so they are approximate. Some libraries keep several widgets in one folder, so a few numbers are too low.

## The first ones to consider

1. **Stepper, or wizard (18).** The most common widget that we do not have. `PLAN.md` has it under "only when someone asks", and this number is a reason to look at that again
2. **Number field (18).** We only have `type="number"`. This one has buttons for more and less, numbers as a country writes them, and units
3. **Split panes (about 14).** They fit apps with the data grid, the data tree and the ribbon
4. **Query builder (4).** Rules with "and" and "or", in each other. The data grid already filters with mingo, so both can use one form of query
5. **Scheduler (5).** A day, a week and a month with events. It is large, and the kind of widget that is often paywalled, which is a problem that Cuttle is for

## Common in other libraries

| Widget                     | Libraries | Note                                                   |
| -------------------------- | --------- | ------------------------------------------------------ |
| Rating                     | 12        | "Only when someone asks" in `PLAN.md`                  |
| One-time code field        | 11        | "Only when someone asks" in `PLAN.md`                  |
| Timeline, a list of events | 11        | Small, and only shows something                        |
| Empty state                | 11        | Small. The data grid and the tree can use it           |
| Sidebar that gets narrow   | about 10  | `<cuttle-nav>` cannot do it                            |
| Guided tour                | 10        | Can use the popover                                    |
| Text that becomes a field  | 8         |                                                        |
| Copy button                | 8         | Small                                                  |
| Menu bar, mega menu        | 8         | File, Edit, View                                       |
| Description list           | 8         | Names with their values                                |
| Floating action button     | 8         | "Only when someone asks" in `PLAN.md`                  |
| Lightbox                   | 7         | Zooming a picture is not in [the touch plan](touch.md) |
| Table of contents          | 6         | Follows the scrolling                                  |
| Statistic                  | 6         | Goes well with the sparkline                           |
| Hover card                 | 5         | Needs another way for touch and a keyboard             |
| Command palette            | 4         | "Only when someone asks" in `PLAN.md`                  |

## For enterprise apps

| Widget               | Libraries | Note                                                            |
| -------------------- | --------- | --------------------------------------------------------------- |
| Transfer list        | 5         | Two lists, and moving between them                              |
| Tree select          | 4         | Our tree in a field                                             |
| Cascader             | 4         | A choice in steps, one list for each level                      |
| Notification center  | 3         | Keeps what was in a toast                                       |
| Bar for chosen rows  | 3         | For what is chosen in the data grid                             |
| Org chart, diagram   | 3         | Large. Probably needs an engine                                 |
| Gantt                | 2         | Large. "Only when someone asks" in [the charts plan](charts.md) |
| Dashboard with tiles | 2         | Maybe a part of the widget platform                             |
| Pivot table          | 2         | Large                                                           |
| File manager         | 2         | Mostly a tree, a grid and a breadcrumb                          |
| Kanban board         | 1         | Can use how the data tree moves rows                            |

## For a chat with an AI

About 7 of the libraries have parts for this now. The useful ones are a list of messages, a field for the prompt with files, text that comes in bit by bit, the sources, and steps that open and close.

## Widgets of one kind

These come from small libraries that only do one thing.

- **Would fit:** a signature, two pictures to compare, a QR code, a time such as "5 minutes ago", an emoji picker, a knob for an angle, and cutting a picture
- **Need an engine:** a code editor, the difference between two texts, a PDF viewer, and a spreadsheet

## Better as a part of what we have

- **Menu:** opening with a right click (7). `hold-for` is only for holding down. The data tree, which is being built, needs a right click anyway
- **Text field:** showing the password (8), and a mask for what is typed (3)
- **Avatar:** several that overlap (7)
- **File field:** a list of the files, with how far each one is and trying again
- **Searchable select:** adding new choices. [Its plan](searchable-select.md) has it for later
- **Textarea:** mentions with @ (3)

## Already decided

- **Planned:** the WYSIWYG editor, and a heatmap
- **Not planned:** maps, grid and container, and scroll area
- **Better left out:** masonry, a watermark, moving text and tilting. They are mostly CSS, or only decoration

## Where the numbers come from

Ant Design, Ark UI, Base UI, Carbon, Chakra UI, Cloudscape, DevExtreme, Element Plus, Elastic UI, Fluent, HeroUI, Ionic, Lion, Mantine, Material for Android, Material UI with MUI X, Angular Material, PatternFly, PrimeNG, Quasar, shadcn/ui, Spectrum, Syncfusion, UI5, Vaadin, Vuetify and Web Awesome. For widgets of one kind also [awesome-standalones](https://github.com/davatron5000/awesome-standalones).
