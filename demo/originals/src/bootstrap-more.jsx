/** More examples with Bootstrap. It has no avatar, chip and calendar, and no range slider. */
import { useEffect, useRef } from "react";
import { Popover } from "bootstrap";

import { CITIES, Column, Icon, OSLO, SECTIONS } from "./shared.jsx";

const Link = ({ active, children }) => (
  <a className={`nav-link ${active ? "active" : ""}`} href="#there">
    {children}
  </a>
);

export const MORE = {
  "button-group-basic": () => (
    <div className="btn-group">
      {["Day", "Week", "Month"].map((text) => (
        <button key={text} type="button" className="btn btn-outline-dark">
          {text}
        </button>
      ))}
    </div>
  ),
  "button-group-split": () => (
    <div className="btn-group">
      <button type="button" className="btn btn-primary">
        Save
      </button>
      <button
        type="button"
        className="btn btn-primary dropdown-toggle dropdown-toggle-split"
        data-bs-toggle="dropdown"
      />
      <ul className="dropdown-menu">
        <li>
          <a className="dropdown-item" href="#copy">
            Save a copy
          </a>
        </li>
        <li>
          <a className="dropdown-item" href="#close">
            Save and close
          </a>
        </li>
      </ul>
    </div>
  ),
  "toggle-group-basic": () => (
    <div className="btn-group">
      {["Day", "Week", "Month", "Year"].map((text) => [
        <input
          key={text}
          type="radio"
          className="btn-check"
          name="dates"
          id={text}
          defaultChecked={text === "Week"}
          disabled={text === "Year"}
        />,
        <label key={`${text}-label`} className="btn btn-outline-primary" htmlFor={text}>
          {text}
        </label>,
      ])}
    </div>
  ),
  "slider-basic": () => (
    <Column>
      <input type="range" className="form-range" defaultValue="40" />
    </Column>
  ),
  "file-field-basic": () => (
    <Column>
      <div>
        <div className="form-label">Picture</div>
        <input className="form-control" type="file" />
      </div>
      <div>
        <div className="form-label">Documents</div>
        <input className="form-control" type="file" multiple />
        <div className="form-text">PDF or text.</div>
      </div>
      <div>
        <div className="form-label">Disabled</div>
        <input className="form-control" type="file" disabled />
      </div>
    </Column>
  ),
  "app-bar-basic": () => (
    <nav className="navbar bg-primary" data-bs-theme="dark">
      <div className="container-fluid">
        <span className="navbar-brand">Notes</span>
        <div className="navbar-nav">
          <Link>Log in</Link>
        </div>
      </div>
    </nav>
  ),
  "nav-basic": () => (
    <nav className="nav nav-pills flex-column" style={{ maxWidth: 280 }}>
      <Link active>Home</Link>
      <Link>Mail</Link>
      <Link>Profile</Link>
      <Link>Security</Link>
    </nav>
  ),
  "breadcrumb-basic": () => (
    <ol className="breadcrumb">
      <li className="breadcrumb-item">
        <a href="#home">Home</a>
      </li>
      <li className="breadcrumb-item">
        <a href="#books">Books</a>
      </li>
      <li className="breadcrumb-item active">Poetry</li>
    </ol>
  ),
  "pagination-basic": () => (
    <ul className="pagination">
      {["«", 1, 2, 3, 4, 5, "…", 10, "»"].map((text) => (
        <li
          key={text}
          className={`page-item ${text === 3 ? "active" : ""} ${text === "…" ? "disabled" : ""}`}
        >
          <a className="page-link" href="#there">
            {text}
          </a>
        </li>
      ))}
    </ul>
  ),
  "drawer-basic": () => (
    <>
      <button
        type="button"
        className="btn btn-primary"
        data-bs-toggle="offcanvas"
        data-bs-target="#drawer"
      >
        Open
      </button>
      <div className="offcanvas offcanvas-end" id="drawer" tabIndex="-1">
        <div className="offcanvas-header">
          <h5 className="offcanvas-title">Filters</h5>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" />
        </div>
        <div className="offcanvas-body">
          <label className="form-check">
            <input className="form-check-input" type="checkbox" defaultChecked />
            <span className="form-check-label">In stock</span>
          </label>
        </div>
      </div>
    </>
  ),
  "popover-basic": () => {
    const button = useRef(null);
    useEffect(() => {
      const popover = new Popover(button.current, {
        title: "Oslo",
        content: OSLO,
        placement: "bottom",
      });
      return () => popover.dispose();
    }, []);
    return (
      <button ref={button} type="button" className="btn btn-light">
        Details
      </button>
    );
  },
  "skeleton-basic": () => (
    <div className="placeholder-glow" style={{ maxWidth: 320 }}>
      <span className="placeholder col-12" /> <span className="placeholder col-7" />
    </div>
  ),
  "accordion-basic": () => (
    <div className="accordion" style={{ maxWidth: 480 }}>
      {SECTIONS.map(({ title, text, disabled }, index) => (
        <div key={title} className="accordion-item">
          <h2 className="accordion-header">
            <button
              type="button"
              className={`accordion-button ${index === 0 ? "" : "collapsed"}`}
              data-bs-toggle="collapse"
              data-bs-target={`#${title}`}
              disabled={disabled}
            >
              {title}
            </button>
          </h2>
          <div id={title} className={`accordion-collapse collapse ${index === 0 ? "show" : ""}`}>
            <div className="accordion-body">{text}</div>
          </div>
        </div>
      ))}
    </div>
  ),
  "divider-basic": () => (
    <Column>
      <span>Above</span>
      <hr style={{ margin: 0 }} />
      <span>Below</span>
    </Column>
  ),
  "list-basic": () => (
    <div className="list-group" style={{ maxWidth: 360 }}>
      <button type="button" className="list-group-item list-group-item-action active">
        <Icon name="mail" width="24" className="me-2" />
        Inbox
      </button>
      <button type="button" className="list-group-item list-group-item-action">
        <Icon name="home" width="24" className="me-2" />
        Home
      </button>
      <button type="button" className="list-group-item list-group-item-action" disabled>
        <Icon name="trash" width="24" className="me-2" />
        Trash
      </button>
    </div>
  ),
  "table-basic": () => (
    <table className="table">
      <thead>
        <tr>
          <th>City</th>
          <th>Country</th>
          <th className="text-end">People</th>
        </tr>
      </thead>
      <tbody>
        {CITIES.map(([city, country, people]) => (
          <tr key={city}>
            <td>{city}</td>
            <td>{country}</td>
            <td className="text-end">{people}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};
