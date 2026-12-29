/** The examples of the playground, made with Bootstrap. */
import "bootstrap";
import { useEffect, useRef } from "react";
import { Tooltip } from "bootstrap";

import { MORE } from "./bootstrap-more.jsx";
import { ALERTS, Column, FRUIT, OSLO, Plus, Row, TABS } from "./shared.jsx";

const COLORS = [
  ["neutral", "light"],
  ["primary", "primary"],
  ["secondary", "secondary"],
  ["success", "success"],
  ["warning", "warning"],
  ["danger", "danger"],
  ["info", "info"],
];
const Button = ({ kind, className = "", ...rest }) => (
  <button type="button" className={`btn btn-${kind} ${className}`} {...rest} />
);
const Field = ({ label, help, error, children }) => (
  <div>
    <div className="form-label">{label}</div>
    {children}
    {help && <div className="form-text">{help}</div>}
    {error && <div className="invalid-feedback">{error}</div>}
  </div>
);
const Check = ({ label, className = "", some, ...rest }) => (
  <label className={`form-check ${className}`}>
    <input
      className="form-check-input"
      type="checkbox"
      ref={(input) => {
        if (input) input.indeterminate = Boolean(some);
      }}
      {...rest}
    />
    <span className="form-check-label">{label}</span>
  </label>
);

export const EXAMPLES = {
  ...MORE,
  "button-basic": () => (
    <>
      <Button kind="primary">Save</Button> <Button kind="light">Cancel</Button>
    </>
  ),
  "button-variants": () => (
    <div className="variants">
      {COLORS.map(([label, color]) => [
        <Button key={`${label}1`} kind={color}>
          {label}
        </Button>,
        <span key={`${label}2`} />,
        <Button key={`${label}3`} kind={`outline-${color}`}>
          {label}
        </Button>,
        label === "primary" ? (
          <Button key={`${label}4`} kind="link">
            {label}
          </Button>
        ) : (
          <span key={`${label}4`} />
        ),
      ])}
    </div>
  ),
  "button-sizes": () => (
    <>
      <Button kind="primary" className="btn-sm">
        Small
      </Button>{" "}
      <Button kind="primary">Medium</Button>{" "}
      <Button kind="primary" className="btn-lg">
        Large
      </Button>
    </>
  ),
  "button-icons": () => (
    <Button kind="primary">
      <Plus width="16" /> Add
    </Button>
  ),
  "button-disabled": () => (
    <>
      <Button kind="primary" disabled>
        solid
      </Button>{" "}
      <Button kind="outline-primary" disabled>
        outline
      </Button>{" "}
      <Button kind="link" disabled>
        text
      </Button>
    </>
  ),
  "text-field-basic": () => (
    <Column>
      <Field label="Name">
        <input className="form-control" />
      </Field>
      <Field label="City">
        <input className="form-control" defaultValue="Oslo" />
      </Field>
      <Field label="Email" help="We never share it.">
        <input className="form-control" placeholder="name@example.com" />
      </Field>
    </Column>
  ),
  "text-field-states": () => (
    <Column>
      <Field label="Required">
        <input className="form-control" required />
      </Field>
      <Field label="Error" error="This city does not exist.">
        <input className="form-control is-invalid" defaultValue="Oslo!" />
      </Field>
      <Field label="Disabled">
        <input className="form-control" defaultValue="Oslo" disabled />
      </Field>
      <Field label="Read only">
        <input className="form-control" defaultValue="Oslo" readOnly />
      </Field>
    </Column>
  ),
  "textarea-basic": () => (
    <Column>
      <Field label="Message">
        <textarea className="form-control" rows="3" />
      </Field>
      <Field label="About you" help="In a few lines.">
        <textarea className="form-control" rows="3" defaultValue="I live in Oslo." />
      </Field>
    </Column>
  ),
  "select-basic": () => (
    <Column>
      <Field label="Fruit">
        <select className="form-select" defaultValue="">
          <option value="" />
          {FRUIT.map(({ label, ...rest }) => (
            <option key={label} {...rest}>
              {label}
            </option>
          ))}
        </select>
      </Field>
    </Column>
  ),
  "checkbox-basic": () => (
    <Row>
      <Check label="Off" />
      <Check label="On" defaultChecked />
      <Check label="Some" some />
    </Row>
  ),
  "radio-group-basic": () => (
    <>
      <Check type="radio" name="size" label="Small" />
      <Check type="radio" name="size" label="Medium" defaultChecked />
      <Check type="radio" name="size" label="Large" disabled />
    </>
  ),
  "switch-basic": () => (
    <Row>
      <Check className="form-switch" label="Off" />
      <Check className="form-switch" label="On" defaultChecked />
    </Row>
  ),
  "dialog-basic": () => (
    <>
      <Button kind="primary" data-bs-toggle="modal" data-bs-target="#dialog">
        Open
      </Button>
      <div className="modal fade" id="dialog" tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Delete this file?</h5>
            </div>
            <div className="modal-body">You cannot take this back.</div>
            <div className="modal-footer">
              <Button kind="link" data-bs-dismiss="modal">
                Cancel
              </Button>
              <Button kind="danger" data-bs-dismiss="modal">
                Delete
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  ),
  "menu-basic": () => (
    <div className="dropdown">
      <Button kind="light" className="dropdown-toggle" data-bs-toggle="dropdown">
        Edit
      </Button>
      <ul className="dropdown-menu">
        <li>
          <button className="dropdown-item">Copy</button>
        </li>
        <li>
          <button className="dropdown-item disabled">Paste</button>
        </li>
        <li>
          <hr className="dropdown-divider" />
        </li>
        <li>
          <button className="dropdown-item text-danger">Delete</button>
        </li>
      </ul>
    </div>
  ),
  "tooltip-basic": () => {
    const button = useRef(null);
    useEffect(() => {
      const tooltip = new Tooltip(button.current, { title: "Opens at once", placement: "bottom" });
      return () => tooltip.dispose();
    }, []);
    return (
      <button type="button" className="btn btn-light" ref={button}>
        At once
      </button>
    );
  },
  "alert-basic": () => (
    <Column width={560}>
      {ALERTS.map(([intent, text]) => (
        <div key={intent} className={`alert alert-${intent} mb-0`}>
          {text}
        </div>
      ))}
    </Column>
  ),
  "toast-basic": () => (
    <div className="toast show">
      <div className="d-flex">
        <div className="toast-body">Your changes are saved.</div>
        <button type="button" className="btn-close me-2 m-auto" aria-label="Close" />
      </div>
    </div>
  ),
  "badge-basic": () => (
    <Row>
      {COLORS.map(([label, color]) => (
        <span key={label} className={`badge text-bg-${color}`}>
          {label}
        </span>
      ))}
    </Row>
  ),
  "progress-bar": () => (
    <Column>
      <div className="progress">
        <div className="progress-bar" style={{ width: "60%" }} />
      </div>
    </Column>
  ),
  "progress-circle": () => <div className="spinner-border text-primary" />,
  "tabs-basic": () => (
    <>
      <ul className="nav nav-tabs">
        {TABS.map(({ value, label, disabled }, index) => (
          <li key={value} className="nav-item">
            <button
              className={`nav-link ${index === 0 ? "active" : ""}`}
              data-bs-toggle="tab"
              data-bs-target={`#${value}`}
              disabled={disabled}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
      <div className="tab-content py-3">
        {TABS.map(({ value, text }, index) => (
          <div key={value} id={value} className={`tab-pane ${index === 0 ? "active" : ""}`}>
            {text}
          </div>
        ))}
      </div>
    </>
  ),
  "card-basic": () => (
    <div className="card" style={{ maxWidth: 340 }}>
      <div className="card-body">
        <h5 className="card-title">Oslo</h5>
        <h6 className="card-subtitle mb-2 text-body-secondary">The capital of Norway</h6>
        <p className="card-text">{OSLO}</p>
        <a href="#top" className="card-link">
          Read more
        </a>
      </div>
    </div>
  ),
};
