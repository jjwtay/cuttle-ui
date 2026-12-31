/** Pages with most of the components, closed. */

import { INTENTS } from "../looks.ts";
import { CHOICE, GRID } from "./grids.ts";
import { ICON } from "./icon.ts";

export const EVERYTHING: string = `
  ${INTENTS.map(
    (intent) => `
    ${["solid", "soft", "outline", "text"].map((variant) => `<cuttle-button intent="${intent}" variant="${variant}">${intent}</cuttle-button>`).join("")}
    ${["solid", "soft", "outline"].map((variant) => `<cuttle-badge intent="${intent}" variant="${variant}">${intent}</cuttle-badge>`).join("")}
    <cuttle-checkbox checked intent="${intent}">${intent}</cuttle-checkbox>
    <cuttle-switch checked intent="${intent}">${intent}</cuttle-switch>
    <cuttle-progress value="40" intent="${intent}" label="${intent}"></cuttle-progress>
    <cuttle-toast intent="${intent}" duration="0" closable>${intent}</cuttle-toast>
    <cuttle-alert intent="${intent}" closable><span slot="title">Title</span>${intent}</cuttle-alert>`,
  ).join("")}
  <cuttle-text-field label="Name" value="Ada" help="Help"></cuttle-text-field>
  <cuttle-text-field label="Empty" placeholder="Example"></cuttle-text-field>
  <cuttle-text-field label="Wrong" value="x" error="This is wrong"></cuttle-text-field>
  <cuttle-textarea label="Text" value="Some text"></cuttle-textarea>
  <cuttle-radio-group label="Size" value="a" help="Help">
    <cuttle-radio value="a">A</cuttle-radio><cuttle-radio value="b">B</cuttle-radio>
  </cuttle-radio-group>
  <cuttle-tabs label="Tabs">
    <cuttle-tab value="a">A</cuttle-tab><cuttle-tab value="b">B</cuttle-tab>
    <cuttle-tab-panel value="a">First</cuttle-tab-panel><cuttle-tab-panel value="b">Second</cuttle-tab-panel>
  </cuttle-tabs>
  <cuttle-card><span slot="title">Title</span><span slot="description">Description</span>Text</cuttle-card>
  <cuttle-tooltip content="More"><cuttle-button>Tooltip</cuttle-button></cuttle-tooltip>
  <cuttle-progress shape="circle" label="Loading"></cuttle-progress>
  <cuttle-select label="Fruit" value="a">
    <cuttle-option value="a">Apple</cuttle-option><cuttle-option value="b">Banana</cuttle-option>
  </cuttle-select>`;

/** The components that show and order things. */
export const CONTENT: string = `
  ${INTENTS.map(
    (intent) => `
    ${["solid", "soft", "outline"].map((variant) => `<cuttle-chip intent="${intent}" variant="${variant}" removable>${intent}</cuttle-chip>`).join("")}
    <cuttle-chip selectable selected intent="${intent}">${intent}</cuttle-chip>
    <cuttle-avatar name="Ada Lovelace" intent="${intent}"></cuttle-avatar>`,
  ).join("")}
  <cuttle-chip selectable>Fruit</cuttle-chip>
  <cuttle-divider>or</cuttle-divider><cuttle-avatar></cuttle-avatar><cuttle-skeleton></cuttle-skeleton>
  <cuttle-meter label="A" value="40"></cuttle-meter><cuttle-meter shape="arc" label="B" value="40" intent="warning"><i slot="state">C</i></cuttle-meter><cuttle-meter label="D"></cuttle-meter>
  <cuttle-sparkline shape="area" label="A" values="1 3 2"></cuttle-sparkline><cuttle-sparkline shape="bars" label="B" values="1 3 2"></cuttle-sparkline>
  <cuttle-accordion>
    <cuttle-accordion-item open>${ICON}<span slot="title">Delivery</span>Text</cuttle-accordion-item>
    <cuttle-accordion-item><span slot="title">Returns</span>Text</cuttle-accordion-item>
  </cuttle-accordion>
  <cuttle-list>
    <cuttle-list-item>${ICON}Text<span slot="description">More</span></cuttle-list-item>
    <cuttle-list-item href="#a" selected>Link<span slot="description">More</span></cuttle-list-item>
    <cuttle-list-item interactive>Button</cuttle-list-item>
  </cuttle-list>
  <cuttle-table label="Cities" striped><table>
    <caption>Cities</caption>
    <thead><tr><th>City</th><th>People</th></tr></thead>
    <tbody><tr aria-selected="true"><td>Oslo</td><td>1</td></tr><tr><td>Bergen</td><td>2</td></tr></tbody>
  </table></cuttle-table>`;

/** What a finger moves, with the buttons behind one row in view. */
export const TOUCH: string = `
  <cuttle-list label="Messages">${["swiped", "middle", "last"]
    .map(
      (id) => `<cuttle-swipe id="${id}" more-label="More for the ${id}">
        <cuttle-list-item interactive>Mail<span slot="description">More</span></cuttle-list-item>
        <cuttle-swipe-action slot="start" value="read" full-swipe>Read</cuttle-swipe-action>
        ${INTENTS.map((intent) => `<cuttle-swipe-action slot="end" value="${intent}" intent="${intent}">${ICON}${intent}</cuttle-swipe-action>`).join("")}
      </cuttle-swipe>`,
    )
    .join("")}</cuttle-list>
  <cuttle-refresh loading><p style="height: 120px">News</p></cuttle-refresh>
  <cuttle-carousel label="Places">
    <cuttle-carousel-item><div style="height: 120px"></div><span slot="caption">Reine</span></cuttle-carousel-item>
    <cuttle-carousel-item label="Senja"><p>Senja</p></cuttle-carousel-item></cuttle-carousel>
  <cuttle-carousel several label="More places">${["A", "B", "C"].map((name) => `<cuttle-carousel-item label="${name}" style="width: 400px">${name}</cuttle-carousel-item>`).join("")}</cuttle-carousel>
  <script type="module">
    const row = document.querySelector("#swiped");
    await row.updateComplete;
    row.show("end");
  </script>`;

/** The components to find the way with, and the newer controls. */
export const CONTROLS: string = `
  <cuttle-toolbar side="top" label="Text"><cuttle-button variant="text">Bold</cuttle-button>
    <cuttle-divider></cuttle-divider><cuttle-button variant="text" active>Italic</cuttle-button></cuttle-toolbar>
  <cuttle-toolbar label="Tools" size="small"><cuttle-button variant="text" icon-only aria-label="Add">${ICON}</cuttle-button>
    <cuttle-toggle-group aria-label="Mode" value="a"><cuttle-toggle value="a">A</cuttle-toggle><cuttle-toggle value="b">B</cuttle-toggle></cuttle-toggle-group>
    <cuttle-menu><cuttle-button slot="trigger" variant="text">More</cuttle-button><cuttle-menu-item>One</cuttle-menu-item></cuttle-menu>
    <cuttle-button slot="end" variant="text">Help</cuttle-button></cuttle-toolbar>
  <cuttle-app-bar><span slot="title">Notes</span>
    <cuttle-button variant="text">Mine</cuttle-button></cuttle-app-bar>
  <cuttle-app-bar intent="primary"><span slot="title">Notes</span>
    <cuttle-button slot="end" variant="text">Log in</cuttle-button></cuttle-app-bar>
  <cuttle-breadcrumb><cuttle-breadcrumb-item href="#a">Home</cuttle-breadcrumb-item>
    <cuttle-breadcrumb-item>Poetry</cuttle-breadcrumb-item></cuttle-breadcrumb>
  <cuttle-pagination page="5" pages="20"></cuttle-pagination>
  <cuttle-nav label="Main"><cuttle-nav-item href="#a" current>${ICON}Home</cuttle-nav-item>
    <cuttle-nav-group label="Settings"><cuttle-nav-item href="#b">Profile</cuttle-nav-item></cuttle-nav-group>
    <cuttle-nav-group label="More" collapsible open><cuttle-nav-item href="#c">Files</cuttle-nav-item></cuttle-nav-group>
  </cuttle-nav>
  <cuttle-tree label="Files" value="a" guides>
    <cuttle-tree-item value="a" open>${ICON}Images<cuttle-badge slot="end">3</cuttle-badge>
      <cuttle-tree-item value="b">logo.svg</cuttle-tree-item></cuttle-tree-item>
    <cuttle-tree-item value="c" disabled>System</cuttle-tree-item></cuttle-tree>
  <cuttle-tree label="Colors" multiple>
    <cuttle-tree-item open>All<cuttle-tree-item selected>Red</cuttle-tree-item><cuttle-tree-item>Blue</cuttle-tree-item></cuttle-tree-item>
    <cuttle-tree-item disabled selected>Green</cuttle-tree-item></cuttle-tree>
  <cuttle-tree label="Projects"><cuttle-tree-item lazy open>Notes</cuttle-tree-item>
    <cuttle-tree-item lazy open error="No connection">Archive</cuttle-tree-item></cuttle-tree>
  <cuttle-button-group label="Text"><cuttle-button variant="outline">A</cuttle-button>
    <cuttle-button variant="outline">B</cuttle-button></cuttle-button-group>
  <cuttle-toggle-group label="Dates" value="a" help="Help"><cuttle-toggle value="a">Day</cuttle-toggle>
    <cuttle-toggle value="b">Week</cuttle-toggle></cuttle-toggle-group>
  <cuttle-combobox label="Fruit" value="a" clearable><cuttle-option value="a">Apple</cuttle-option></cuttle-combobox>
  <cuttle-combobox label="Fruits" multiple><cuttle-option value="a" selected>Apple</cuttle-option>
    <cuttle-option value="b" selected>Banana</cuttle-option></cuttle-combobox>
  <cuttle-slider label="Distance" value="40" unit="kilometer" show-value help="Help"></cuttle-slider>
  <cuttle-slider label="Price" value="20" end="60" error="Too much"></cuttle-slider>
  <cuttle-file-field label="Picture" help="Help"></cuttle-file-field>
  <cuttle-date-picker label="Departure" value="2026-12-24"></cuttle-date-picker>
  <cuttle-date-picker label="Return" error="This is wrong"></cuttle-date-picker>
  <cuttle-date-range-picker label="Holiday" value="2026-12-24" end="2027-01-03"></cuttle-date-range-picker>
  <cuttle-time-picker label="Alarm" value="14:30"></cuttle-time-picker>
  <cuttle-date-time-picker label="Starts" value="2026-12-30T14:30"></cuttle-date-time-picker>
  <cuttle-calendar value="2026-12-24" min="2026-12-05"></cuttle-calendar>
  <cuttle-color-picker label="Line" value="#2885fd"></cuttle-color-picker>
  <cuttle-color-picker label="Paper" error="This is wrong"></cuttle-color-picker>
  <cuttle-color-panel label="Paint" color-view="shades" value="#2885fd"></cuttle-color-panel>
  ${GRID}${CHOICE}`;
