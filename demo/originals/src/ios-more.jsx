/** More examples with Framework7, for what it has. It has no alert, navigation or pagination of a page. */
import { useEffect, useRef } from "react";

import { CITIES, Column, Icon, Row, SECTIONS, TABS } from "./shared.jsx";

const Check = ({ kind = "checkbox", label, ...rest }) => (
  <label style={{ display: "inline-flex", alignItems: "center", gap: 12, fontSize: 17 }}>
    <span className={kind}>
      <input type={kind} {...rest} />
      <i className={`icon-${kind}`} />
    </span>
    {label}
  </label>
);
const Segments = ({ items }) => (
  <div className="segmented segmented-strong segmented-round">
    {items.map(({ label, active, disabled }) => (
      <button
        key={label}
        type="button"
        className={`button button-round ${active ? "button-active" : ""} ${disabled ? "disabled" : ""}`}
      >
        {label}
      </button>
    ))}
    <span className="segmented-highlight" />
  </div>
);
const Badge = ({ color, children }) => (
  <span className={`badge ${color ? `color-${color}` : ""}`}>{children}</span>
);
const Preloader = ({ size }) => (
  <span className="preloader" style={size ? { width: size, height: size } : undefined}>
    <span className="preloader-inner">
      {Array.from({ length: 8 }, (_, index) => (
        <span key={index} className="preloader-inner-line" />
      ))}
    </span>
  </span>
);

/** What its script makes in an element of ours. */
const Made = ({ make, ...rest }) => {
  const element = useRef(null);
  useEffect(() => {
    // After the script of the page itself has started.
    const timer = setTimeout(() => make(element.current));
    return () => clearTimeout(timer);
  }, []);
  return <div ref={element} {...rest} />;
};

/** The examples, for the script of Framework7. */
export const more = (start) => ({
  "checkbox-basic": () => (
    <Row>
      <Check label="Off" />
      <Check label="On" defaultChecked />
    </Row>
  ),
  "radio-group-basic": () => (
    <Column>
      {["Small", "Medium", "Large"].map((label) => (
        <Check
          key={label}
          kind="radio"
          name="size"
          label={label}
          defaultChecked={label === "Medium"}
        />
      ))}
    </Column>
  ),
  "tabs-basic": () => (
    <Column>
      <Segments items={TABS.map((tab, index) => ({ ...tab, active: index === 0 }))} />
      <div style={{ fontSize: 17 }}>{TABS[0].text}</div>
    </Column>
  ),
  "tab-bar-basic": () => (
    <div className="toolbar tabbar tabbar-icons toolbar-bottom" style={{ margin: "0 -24px -24px" }}>
      <div className="toolbar-inner">
        <div className="toolbar-pane">
          {["Home", "Search", "Mail", "Me"].map((name, index) => (
            <a
              key={name}
              href={`#${name}`}
              className={`tab-link ${index === 0 ? "tab-link-active" : ""}`}
            >
              <i className="icon">
                <Icon name={name === "Me" ? "person" : name.toLowerCase()} width="28" />
                {name === "Mail" && <Badge color="red">3</Badge>}
              </i>
              <span className="tabbar-label">{name}</span>
            </a>
          ))}
          <span className="tab-link-highlight" style={{ width: "25%" }} />
        </div>
      </div>
    </div>
  ),
  "toggle-group-basic": () => (
    <Column width={300}>
      <Segments
        items={[
          { label: "Day" },
          { label: "Week", active: true },
          { label: "Month" },
          { label: "Year", disabled: true },
        ]}
      />
    </Column>
  ),
  "slider-basic": () => (
    <Column>
      <Made
        className="range-slider"
        make={(el) => start().range.create({ el, min: 0, max: 100, value: 40 })}
      />
    </Column>
  ),
  "slider-range": () => (
    <Column>
      <Made
        className="range-slider"
        make={(el) => start().range.create({ el, dual: true, min: 0, max: 100, value: [20, 60] })}
      />
    </Column>
  ),
  "progress-bar": () => (
    <Column>
      <Made className="progressbar" make={(el) => start().progressbar.set(el, 60)} />
      <div className="progressbar-infinite" />
    </Column>
  ),
  "progress-circle": () => <Preloader />,
  "accordion-basic": () => (
    <Column>
      <div className="list list-strong inset accordion-list" style={{ margin: 0 }}>
        <ul>
          {SECTIONS.map(({ title, text, disabled }, index) => (
            <li
              key={title}
              className={`accordion-item ${index === 0 ? "accordion-item-opened" : ""} ${disabled ? "disabled" : ""}`}
            >
              <a className="item-link item-content" href="#section">
                <div className="item-inner">
                  <div className="item-title">{title}</div>
                </div>
              </a>
              <div className="accordion-item-content">
                <div className="block">{text}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Column>
  ),
  "chip-basic": () => (
    <Row>
      <div className="chip">
        <div className="chip-label">Plain</div>
      </div>
      <div className="chip chip-outline">
        <div className="chip-label">Outline</div>
      </div>
      <div className="chip">
        <div className="chip-label">Remove me</div>
        <a className="chip-delete" href="#remove" aria-label="Remove" />
      </div>
    </Row>
  ),
  "badge-basic": () => (
    <Row>
      <Badge>3</Badge>
      <Badge color="blue">3</Badge>
      <Badge color="green">3</Badge>
      <Badge color="red">3</Badge>
    </Row>
  ),
  "toast-basic": () => (
    <div style={{ minHeight: 160 }}>
      <button
        type="button"
        className="button button-round button-tonal"
        style={{ width: "auto" }}
        onClick={() =>
          start().toast.create({ text: "Your changes are saved.", closeButton: true }).open()
        }
      >
        Show a toast
      </button>
    </div>
  ),
  "breadcrumb-basic": () => (
    <div className="breadcrumbs">
      <div className="breadcrumbs-item">
        <a className="link" href="#home">
          <Icon name="home" width="18" />
          <span>Home</span>
        </a>
      </div>
      <div className="breadcrumbs-separator" />
      <div className="breadcrumbs-item">
        <a className="link" href="#settings">
          Settings
        </a>
      </div>
      <div className="breadcrumbs-separator" />
      <div className="breadcrumbs-item breadcrumbs-item-active">Profile</div>
    </div>
  ),
  "skeleton-basic": () => (
    <Row>
      <div
        className="skeleton-block skeleton-effect-pulse"
        style={{ width: 48, height: 48, borderRadius: "50%" }}
      />
      <div
        className="skeleton-block skeleton-effect-pulse"
        style={{ width: 200, height: 16, borderRadius: 8 }}
      />
    </Row>
  ),
  "table-basic": () => (
    <div className="card data-table" style={{ margin: 0 }}>
      <table>
        <thead>
          <tr>
            <th className="label-cell">City</th>
            <th className="label-cell">Country</th>
            <th className="numeric-cell">People</th>
          </tr>
        </thead>
        <tbody>
          {CITIES.map(([city, country, people]) => (
            <tr key={city}>
              <td className="label-cell">{city}</td>
              <td className="label-cell">{country}</td>
              <td className="numeric-cell">{people}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
  "calendar-basic": () => (
    <Made
      style={{ width: 324, height: 340 }}
      make={(containerEl) => start().calendar.create({ containerEl, value: [new Date()] })}
    />
  ),
});
