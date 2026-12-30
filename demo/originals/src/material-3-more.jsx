/** More examples with Material Web, for what it has. What is in `labs` is still an experiment there. */
import "@material/web/labs/navigationbar/navigation-bar.js";
import "@material/web/labs/navigationtab/navigation-tab.js";
import "@material/web/labs/segmentedbutton/outlined-segmented-button.js";
import "@material/web/labs/segmentedbuttonset/outlined-segmented-button-set.js";

import { Column, Icon } from "./shared.jsx";

const Tab = ({ name, label, ...rest }) => (
  <md-navigation-tab label={label} {...rest}>
    <Icon slot="active-icon" name={name} width="24" />
    <Icon slot="inactive-icon" name={name} width="24" />
  </md-navigation-tab>
);

export const MORE = {
  "tab-bar-basic": () => (
    <md-navigation-bar style={{ margin: -24 }}>
      <Tab name="home" label="Home" active />
      <Tab name="search" label="Search" />
      <Tab name="mail" label="Mail" show-badge badge-value="3" />
      <Tab name="person" label="Me" />
    </md-navigation-bar>
  ),
  "toggle-group-basic": () => (
    <md-outlined-segmented-button-set>
      <md-outlined-segmented-button label="Day" />
      <md-outlined-segmented-button label="Week" selected no-checkmark />
      <md-outlined-segmented-button label="Month" />
      <md-outlined-segmented-button label="Year" disabled />
    </md-outlined-segmented-button-set>
  ),
  "slider-basic": () => (
    <Column>
      <md-slider value="40" />
    </Column>
  ),
  "slider-range": () => (
    <Column>
      <md-slider range value-start="20" value-end="60" />
    </Column>
  ),
  "chip-basic": () => (
    <md-chip-set>
      <md-assist-chip label="Outline" />
      <md-filter-chip label="Filter" />
      <md-filter-chip label="Chosen" selected />
      <md-input-chip label="Remove me" />
      <md-assist-chip label="Disabled" disabled />
    </md-chip-set>
  ),
  "divider-basic": () => (
    <Column>
      <span>Above</span>
      <md-divider />
      <span>Below</span>
    </Column>
  ),
  "list-basic": () => (
    <md-list style={{ maxWidth: 360 }}>
      <md-list-item type="button">
        <Icon slot="start" name="mail" width="24" />
        Inbox
      </md-list-item>
      <md-list-item type="button">
        <Icon slot="start" name="home" width="24" />
        Home
        <div slot="supporting-text">Bills and repairs</div>
      </md-list-item>
      <md-list-item type="button" disabled>
        <Icon slot="start" name="trash" width="24" />
        Trash
      </md-list-item>
    </md-list>
  ),
};
