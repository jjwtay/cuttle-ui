/** The examples of the playground, made with Framework7: iOS 26 for web pages. */
import Framework7 from "framework7/lite-bundle";
import { useEffect, useRef } from "react";

import { more } from "./ios-more.jsx";
import { Column, Icon, OSLO, Plus, Row } from "./shared.jsx";

const Button = ({ kind = "tonal", className = "", ...rest }) => (
  <button
    type="button"
    className={`button button-round button-${kind} ${className}`}
    style={{ width: "auto", display: "inline-flex" }}
    {...rest}
  />
);
const Group = ({ children }) => (
  <div className="list list-strong inset" style={{ margin: 0 }}>
    <ul>{children}</ul>
  </div>
);
const Field = ({ label, help, error, children }) => (
  <li className={`item-content item-input ${error ? "item-input-with-error-message" : ""}`}>
    <div className="item-inner">
      <div className="item-title item-label">{label}</div>
      <div className={`item-input-wrap ${error ? "input-invalid" : ""}`}>
        {children}
        {help && <div className="item-input-info">{help}</div>}
        {error && <div className="item-input-error-message">{error}</div>}
      </div>
    </div>
  </li>
);
const Toggle = (props) => (
  <label className="toggle toggle-init">
    <input type="checkbox" {...props} />
    <span className="toggle-icon" />
  </label>
);
const Item = ({ icon, title, text }) => (
  <li>
    <a className="item-link item-content" href="#item">
      <div className="item-media">
        <Icon name={icon} width="26" />
      </div>
      <div className="item-inner">
        <div className="item-title">
          {title}
          {text && <div className="item-footer">{text}</div>}
        </div>
      </div>
    </a>
  </li>
);

let app;
/** Its dialog and its menu are made by its own script. */
const start = () => {
  app ??= new Framework7({ el: "#root", theme: "ios", touch: { tapHold: false } });
  return app;
};
const openDialog = () =>
  start()
    .dialog.create({
      title: "Delete this file?",
      text: "You cannot take this back.",
      buttons: [{ text: "Cancel" }, { text: "Delete", strong: true }],
    })
    .open();
const MenuExample = () => {
  const button = useRef(null);
  const popover = useRef(null);
  const open = () => app.popover.open(popover.current, button.current);
  return (
    <div style={{ minHeight: 280 }}>
      <button
        ref={button}
        type="button"
        className="button button-tonal button-round"
        style={{ width: "auto" }}
        onClick={open}
      >
        Edit
      </button>
      <div ref={popover} className="popover">
        <div className="popover-inner">
          <div className="list">
            <ul>
              {["Copy", "Paste", "Delete"].map((name) => (
                <li key={name}>
                  <a className="list-button item-link popover-close" href="#item">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export const EXAMPLES = {
  "button-basic": () => (
    <Row>
      <Button kind="fill">Save</Button>
      <Button>Cancel</Button>
    </Row>
  ),
  "button-variants": () => (
    <Row>
      <Button kind="fill">fill</Button>
      <Button>tonal</Button>
      <Button kind="outline">outline</Button>
      <Button kind="text">text</Button>
    </Row>
  ),
  "button-sizes": () => (
    <Row>
      <Button kind="fill" className="button-small">
        Small
      </Button>
      <Button kind="fill">Medium</Button>
      <Button kind="fill" className="button-large">
        Large
      </Button>
    </Row>
  ),
  "button-icons": () => (
    <Row>
      <Button kind="fill">
        <Plus width="20" /> Add
      </Button>
      <Button kind="outline">
        Add <Plus width="20" />
      </Button>
    </Row>
  ),
  "button-disabled": () => (
    <Row>
      <Button kind="fill" className="disabled">
        fill
      </Button>
      <Button kind="outline" className="disabled">
        outline
      </Button>
    </Row>
  ),
  "text-field-basic": () => (
    <Column>
      <Group>
        <Field label="Name">
          <input type="text" />
        </Field>
        <Field label="City">
          <input type="text" defaultValue="Oslo" />
        </Field>
        <Field label="Email" help="We never share it.">
          <input type="email" placeholder="name@example.com" />
        </Field>
      </Group>
    </Column>
  ),
  "text-field-states": () => (
    <Column>
      <Group>
        <Field label="Error" error="This city does not exist.">
          <input type="text" className="input-invalid" defaultValue="Oslo!" />
        </Field>
        <Field label="Disabled">
          <input type="text" defaultValue="Oslo" disabled />
        </Field>
      </Group>
    </Column>
  ),
  "textarea-basic": () => (
    <Column>
      <Group>
        <Field label="Message">
          <textarea defaultValue="Some text" />
        </Field>
      </Group>
    </Column>
  ),
  "switch-basic": () => (
    <Row>
      <Toggle aria-label="Off" />
      <Toggle aria-label="On" defaultChecked />
    </Row>
  ),
  "list-basic": () => (
    <Column>
      <Group>
        <Item icon="mail" title="Inbox" />
        <Item icon="home" title="Home" text="Bills and repairs" />
        <Item icon="trash" title="Trash" />
      </Group>
    </Column>
  ),
  "card-basic": () => (
    <div className="card" style={{ maxWidth: 340, margin: 0 }}>
      <div className="card-header">Oslo</div>
      <div className="card-content card-content-padding">{OSLO}</div>
      <div className="card-footer">
        <a className="link" href="#more">
          Read more
        </a>
      </div>
    </div>
  ),
  "app-bar-basic": () => (
    <div className="navbar" style={{ position: "relative", margin: -24, width: "auto" }}>
      <div className="navbar-bg" />
      <div className="navbar-inner">
        <div className="left">
          <a className="link icon-only" href="#menu" aria-label="Menu">
            <Icon name="menu" width="24" />
          </a>
        </div>
        <div className="title">My app</div>
        <div className="right">
          <a className="link icon-only" href="#add" aria-label="Add">
            <Plus width="24" />
          </a>
        </div>
      </div>
    </div>
  ),
  "dialog-basic": () => (
    <div style={{ minHeight: 280 }}>
      <Button kind="fill" onClick={openDialog}>
        Open
      </Button>
    </div>
  ),
  "menu-basic": MenuExample,
  ...more(start),
};

export const Page = ({ color, children }) => {
  // Its colors come from its script too.
  useEffect(() => void start(), []);
  const root = document.documentElement;
  root.classList.add("ios");
  // It makes the page as high as the window, which would never stop growing in a frame.
  root.style.height = "auto";
  document.body.style.cssText = `margin: 0; height: auto; background: ${color === "dark" ? "#000" : "#f2f2f7"}`;
  return <div style={{ minHeight: 60 }}>{children}</div>;
};
