/** The page of one component: a section with a live code box for each example. */
import "cuttle-ui/table.js";

import { makeBox } from "./box.js";
import { GAPS, gapsBox } from "./gaps.js";
import { needsBadge, needsBox } from "./needs.js";
import { REFERENCE } from "./reference.js";

export const idOf = (title) => title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-");

const make = (tag, text, id) => {
  const element = document.createElement(tag);
  element.textContent = text;
  if (id) element.id = id;
  return element;
};

const row = (tag, cells) => {
  const line = document.createElement("tr");
  line.append(...cells.map((cell) => make(tag, cell)));
  return line;
};
const table = (headings, rows) => {
  const element = document.createElement("table");
  const head = document.createElement("thead");
  head.append(row("th", headings));
  const body = document.createElement("tbody");
  body.append(...rows.map((cells) => row("td", cells)));
  element.append(head, body);
  const scroller = document.createElement("cuttle-table");
  scroller.size = "small";
  scroller.label = headings[0];
  scroller.append(element);
  return scroller;
};
/** The attributes, properties, events, slots, parts, states and variables of a tag. */
const makeReference = (tag) => {
  const {
    attributes = {},
    properties = {},
    events = {},
    slots = {},
    parts,
    states = {},
    variables = {},
  } = REFERENCE[tag];
  const section = document.createElement("section");
  section.id = `${tag}-reference`;
  section.append(make("h3", `<${tag}>`));
  const add = (headings, rows) => rows.length > 0 && section.append(table(headings, rows));
  add(
    ["Attribute", "Values", "Meaning"],
    Object.entries(attributes).map(([name, [values, meaning]]) => [name, values, meaning]),
  );
  add(
    ["Property, for code", "Values", "Meaning"],
    Object.entries(properties).map(([name, [values, meaning]]) => [name, values, meaning]),
  );
  add(["Event", "Meaning"], Object.entries(events));
  add(
    ["Slot", "What goes in it"],
    Object.entries(slots).map(([name, what]) => [name === "default" ? "(none)" : name, what]),
  );
  add(
    ["Part, for CSS", "What it is"],
    Object.entries(parts).map(([name, what]) => [`::part(${name})`, what]),
  );
  add(
    ["State, for CSS", "When"],
    Object.entries(states).map(([name, when]) => [`:state(${name})`, when]),
  );
  add(["Variable, for CSS", "What it sets"], Object.entries(variables));
  return section;
};

/** Makes the page. It is kept while another one is shown, so that edited code stays. */
export const makePage = (component, look) => {
  const element = document.createElement("article");
  const heading = make("h2", component.title);
  element.append(heading);
  if (component.text) element.append(make("p", component.text));
  if (component.needs) {
    heading.append(" ", needsBadge());
    element.append(needsBox(component.needs));
  }
  const gaps = GAPS[component.name];
  if (gaps) element.append(gapsBox(gaps));
  const boxes = component.examples.map((example) => {
    const box = makeBox(example, look);
    const section = document.createElement("section");
    section.id = `${component.name}-${idOf(example.title)}`;
    section.append(make("h3", example.title));
    if (example.text) section.append(make("p", example.text));
    section.append(box.element);
    element.append(section);
    return box;
  });
  const own = `cuttle-${component.name}`;
  const more = component.tags ?? [];
  for (const tag of [own, ...more]) element.append(makeReference(tag));
  return { element, boxes, sections: [...element.querySelectorAll("section")] };
};
