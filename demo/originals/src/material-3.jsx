/** The examples of the playground, made with Material Web. It has no alert, toast, badge and card. */
import "@material/web/all.js";
import { styles as typography } from "@material/web/typography/md-typescale-styles.js";
import { useState } from "react";

import { MORE } from "./material-3-more.jsx";
import { Column, FRUIT, Plus, Row, TABS } from "./shared.jsx";

document.adoptedStyleSheets.push(typography.styleSheet);

/** Material Web is light, unless the page sets the colors. These are its own dark ones. */
const DARK = {
  primary: "#d0bcff",
  "on-primary": "#381e72",
  secondary: "#ccc2dc",
  "secondary-container": "#4a4458",
  "on-secondary-container": "#e8def8",
  error: "#f2b8b5",
  "on-error": "#601410",
  surface: "#141218",
  "on-surface": "#e6e0e9",
  "on-surface-variant": "#cac4d0",
  "surface-container": "#211f26",
  "surface-container-low": "#1d1b20",
  "surface-container-high": "#2b2930",
  "surface-container-highest": "#36343b",
  outline: "#938f99",
  "outline-variant": "#49454f",
};
const Choice = ({ label, children }) => (
  <label style={{ display: "flex", alignItems: "center", gap: 12 }}>
    {children}
    {label}
  </label>
);

export const EXAMPLES = {
  ...MORE,
  "button-basic": () => (
    <>
      <md-filled-button>Save</md-filled-button>{" "}
      <md-filled-tonal-button>Cancel</md-filled-tonal-button>
    </>
  ),
  "button-variants": () => (
    <div className="variants">
      <md-filled-button>primary</md-filled-button>
      <md-filled-tonal-button>primary</md-filled-tonal-button>
      <md-outlined-button>primary</md-outlined-button>
      <md-text-button>primary</md-text-button>
    </div>
  ),
  "button-sizes": () => <md-filled-button>Medium</md-filled-button>,
  "button-icons": () => (
    <Row>
      <md-filled-button>
        <Plus slot="icon" />
        Add
      </md-filled-button>
      <md-outlined-button trailing-icon>
        Add
        <Plus slot="icon" />
      </md-outlined-button>
      <md-icon-button aria-label="Add">
        <Plus width="24" />
      </md-icon-button>
    </Row>
  ),
  "button-disabled": () => (
    <>
      <md-filled-button disabled>solid</md-filled-button>{" "}
      <md-filled-tonal-button disabled>soft</md-filled-tonal-button>{" "}
      <md-outlined-button disabled>outline</md-outlined-button>{" "}
      <md-text-button disabled>text</md-text-button>
    </>
  ),
  "text-field-basic": () => (
    <Column>
      <md-outlined-text-field label="Name" />
      <md-outlined-text-field label="City" value="Oslo" />
      <md-outlined-text-field
        label="Email"
        placeholder="name@example.com"
        supporting-text="We never share it."
      />
    </Column>
  ),
  "text-field-states": () => (
    <Column>
      <md-outlined-text-field label="Required" required />
      <md-outlined-text-field
        label="Error"
        value="Oslo!"
        error
        error-text="This city does not exist."
      />
      <md-outlined-text-field label="Disabled" value="Oslo" disabled />
      <md-outlined-text-field label="Read only" value="Oslo" readOnly />
    </Column>
  ),
  "textarea-basic": () => (
    <Column>
      <md-outlined-text-field type="textarea" label="Message" rows="3" />
      <md-outlined-text-field
        type="textarea"
        label="About you"
        rows="3"
        value="I live in Oslo."
        supporting-text="In a few lines."
      />
    </Column>
  ),
  "select-basic": () => (
    <Column>
      <md-outlined-select label="Fruit">
        {FRUIT.map(({ label, ...rest }) => (
          <md-select-option key={label} {...rest}>
            <div slot="headline">{label}</div>
          </md-select-option>
        ))}
      </md-outlined-select>
    </Column>
  ),
  "checkbox-basic": () => (
    <Row>
      <Choice label="Off">
        <md-checkbox touch-target="wrapper" />
      </Choice>
      <Choice label="On">
        <md-checkbox touch-target="wrapper" checked />
      </Choice>
      <Choice label="Some">
        <md-checkbox touch-target="wrapper" indeterminate />
      </Choice>
    </Row>
  ),
  "radio-group-basic": () => (
    <>
      <Choice label="Small">
        <md-radio name="size" />
      </Choice>
      <Choice label="Medium">
        <md-radio name="size" checked />
      </Choice>
      <Choice label="Large">
        <md-radio name="size" disabled />
      </Choice>
    </>
  ),
  "switch-basic": () => (
    <Row>
      <Choice label="Off">
        <md-switch />
      </Choice>
      <Choice label="On">
        <md-switch selected />
      </Choice>
    </Row>
  ),
  "dialog-basic": () => {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    return (
      <>
        <md-filled-button onClick={() => setOpen(true)}>Open</md-filled-button>
        <md-dialog open={open} onclosed={close}>
          <div slot="headline">Delete this file?</div>
          <div slot="content">You cannot take this back.</div>
          <div slot="actions">
            <md-text-button onClick={close}>Cancel</md-text-button>
            <md-filled-button onClick={close}>Delete</md-filled-button>
          </div>
        </md-dialog>
      </>
    );
  },
  "menu-basic": () => {
    const [open, setOpen] = useState(false);
    return (
      <span style={{ position: "relative" }}>
        <md-filled-tonal-button id="edit" onClick={() => setOpen(true)}>
          Edit
        </md-filled-tonal-button>
        <md-menu anchor="edit" open={open} onclosed={() => setOpen(false)}>
          <md-menu-item>
            <div slot="headline">Copy</div>
          </md-menu-item>
          <md-menu-item disabled>
            <div slot="headline">Paste</div>
          </md-menu-item>
          <md-divider role="separator" tabIndex="-1" />
          <md-menu-item>
            <div slot="headline">Delete</div>
          </md-menu-item>
        </md-menu>
      </span>
    );
  },
  "progress-bar": () => (
    <Column>
      <md-linear-progress value="0.6" />
      <md-linear-progress indeterminate />
    </Column>
  ),
  "progress-circle": () => (
    <Row>
      <md-circular-progress indeterminate />
      <md-circular-progress value="0.7" />
    </Row>
  ),
  "tabs-basic": () => (
    <md-tabs>
      {TABS.slice(0, 2).map(({ value, label }) => (
        <md-primary-tab key={value}>{label}</md-primary-tab>
      ))}
    </md-tabs>
  ),
};

export const Page = ({ color, children }) => {
  const colors = color === "dark" ? DARK : {};
  for (const [name, value] of Object.entries(colors))
    document.documentElement.style.setProperty(`--md-sys-color-${name}`, value);
  document.documentElement.style.background = colors.surface ?? "#fef7ff";
  return (
    <div
      className="md-typescale-body-medium"
      style={{
        margin: -24,
        padding: 24,
        background: colors.surface ?? "#fef7ff",
        color: colors["on-surface"] ?? "#1d1b20",
      }}
    >
      {children}
    </div>
  );
};
