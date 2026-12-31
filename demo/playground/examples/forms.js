/** The examples of what goes in a form. */
import { COLUMN, icon, INTENTS, ROW } from "./shared.js";

const SEND = `<form>
  FIELDS
  <cuttle-button type="submit" intent="primary">Send</cuttle-button>
  <cuttle-button type="reset">Reset</cuttle-button>
</form>
<output></output>

<style>
  form { display: grid; gap: 16px; max-width: 360px; justify-items: start; }
  form > :not(cuttle-button) { width: 100%; }
</style>
<script type="module">
  document.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    document.querySelector("output").textContent = JSON.stringify([...data]);
  });
</script>`;
const FRUIT = `<cuttle-option value="apple">Apple</cuttle-option>
  <cuttle-option value="banana">Banana</cuttle-option>
  <cuttle-option value="cherry" disabled>Cherry (sold out)</cuttle-option>
  <cuttle-option value="mango">Mango</cuttle-option>`;
const inForm = (fields, text = "Send it empty to see how a problem is shown.") => ({
  title: "In a form",
  text,
  code: SEND.replace("FIELDS", fields),
});

export const textField = {
  name: "text-field",
  title: "Text field",
  category: "Text and files",
  examples: [
    {
      title: "Basic",
      original: "text-field-basic",
      code: `${COLUMN}<cuttle-text-field label="Name"></cuttle-text-field>
<cuttle-text-field label="City" value="Oslo"></cuttle-text-field>
<cuttle-text-field label="Email" placeholder="name@example.com" help="We never share it."></cuttle-text-field>`,
    },
    {
      title: "States",
      original: "text-field-states",
      code: `${COLUMN}<cuttle-text-field label="Required" required></cuttle-text-field>
<cuttle-text-field label="Error" value="Oslo!" error="This city does not exist."></cuttle-text-field>
<cuttle-text-field label="Disabled" value="Oslo" disabled></cuttle-text-field>
<cuttle-text-field label="Read only" value="Oslo" readonly></cuttle-text-field>`,
    },
    {
      title: "Sizes",
      code: `${COLUMN}<cuttle-text-field label="Small" size="small"></cuttle-text-field>
<cuttle-text-field label="Medium"></cuttle-text-field>
<cuttle-text-field label="Large" size="large"></cuttle-text-field>`,
    },
    {
      title: "Icons and units",
      code: `${COLUMN}<cuttle-text-field label="Search" type="search">
  ${icon("search", "start")}
</cuttle-text-field>
<cuttle-text-field label="Weight" type="number" min="0">
  <span slot="end">kg</span>
</cuttle-text-field>`,
    },
    {
      title: "Types",
      code: `${COLUMN}<cuttle-text-field label="Password" type="password" value="secret"></cuttle-text-field>
<cuttle-text-field label="Number" type="number" value="4" min="0" max="10"></cuttle-text-field>
<cuttle-text-field label="Date" type="date"></cuttle-text-field>`,
    },
    inForm(`<cuttle-text-field name="name" label="Name" required></cuttle-text-field>
  <cuttle-text-field name="email" label="Email" type="email" required></cuttle-text-field>`),
    {
      title: "Changing the look",
      text: "The label and the help text can have a link in them, and CSS can use the state of the field.",
      code: `${COLUMN}<style>
  cuttle-text-field:state(focused)::part(label) { font-weight: bold; }
</style>

<cuttle-text-field type="email">
  <span slot="label">Email</span>
  <span slot="help">We follow our <a href="#privacy">privacy rules</a></span>
</cuttle-text-field>`,
    },
  ],
};

export const textarea = {
  name: "textarea",
  title: "Textarea",
  category: "Text and files",
  examples: [
    {
      title: "Basic",
      original: "textarea-basic",
      code: `${COLUMN}<cuttle-textarea label="Message"></cuttle-textarea>
<cuttle-textarea label="About you" help="In a few lines." value="I live in Oslo."></cuttle-textarea>`,
    },
    {
      title: "Height",
      text: "The reader can change it, unless it is fixed or grows with the text.",
      code: `${COLUMN}<cuttle-textarea label="Five rows, fixed" rows="5" resize="none"></cuttle-textarea>
<cuttle-textarea label="Grows with the text" resize="auto" value="Type a few lines"></cuttle-textarea>`,
    },
    {
      title: "States",
      code: `${COLUMN}<cuttle-textarea label="Error" error="Please write something."></cuttle-textarea>
<cuttle-textarea label="Disabled" value="Not now" disabled></cuttle-textarea>`,
    },
    inForm(
      `<cuttle-textarea name="message" label="Message" minlength="10" required></cuttle-textarea>`,
    ),
  ],
};

export const select = {
  name: "select",
  tags: ["cuttle-option"],
  title: "Select",
  category: "Choices",
  examples: [
    {
      title: "Basic",
      original: "select-basic",
      height: 320,
      code: `${COLUMN}<cuttle-select label="Fruit">
  ${FRUIT}
</cuttle-select>`,
    },
    {
      title: "Several",
      text: "The chosen ones are shown as text, in the order of the list.",
      height: 320,
      code: `${COLUMN}<cuttle-select label="Fruit" multiple>
  ${FRUIT.replace('value="apple"', 'value="apple" selected').replace('value="mango"', 'value="mango" selected')}
</cuttle-select>`,
    },
    {
      title: "States and sizes",
      height: 460,
      code: `${COLUMN}<cuttle-select label="With an example" placeholder="Choose a fruit">
  ${FRUIT}
</cuttle-select>
<cuttle-select label="Error" error="Choose something.">
  ${FRUIT}
</cuttle-select>
<cuttle-select label="Disabled" value="mango" disabled>
  ${FRUIT}
</cuttle-select>
<cuttle-select label="Small" size="small" value="apple">
  ${FRUIT}
</cuttle-select>`,
    },
    {
      ...inForm(`<cuttle-select name="fruit" label="Fruit" required>
    ${FRUIT}
  </cuttle-select>`),
      height: 320,
    },
    {
      title: "Changing the look",
      text: "Every icon has a slot with the name of its part, so any set of icons fits.",
      height: 240,
      code: `${COLUMN}<style>
  cuttle-select::part(arrow) { color: rebeccapurple; }
  cuttle-select:state(open)::part(control) { outline: 2px dashed rebeccapurple; }
</style>

<cuttle-select label="Country">
  ${icon("plus", "arrow")}
  <cuttle-option value="no">Norway</cuttle-option>
  <cuttle-option value="se">Sweden</cuttle-option>
</cuttle-select>`,
    },
  ],
};

/** A page that searches itself. The list stands for a server. */
const SERVER = `${COLUMN}<cuttle-combobox label="City" filter="none" placeholder="Type a name">
  <span slot="help">Try "os", and wait a moment</span>
</cuttle-combobox>

<script type="module">
  const CITIES = ["Oslo", "Osaka", "Bergen", "Berlin", "Boston", "Lagos", "Lima", "Paris"];
  // Your page would ask its server here.
  const search = async (text) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return CITIES.filter((city) => city.toLowerCase().includes(text.toLowerCase()));
  };

  const box = document.querySelector("cuttle-combobox");
  let last = 0;
  box.addEventListener("cuttle-search", async (event) => {
    const { text } = event.detail;
    const now = ++last;
    box.loading = text !== "";
    const cities = text ? await search(text) : [];
    // An older answer can come later.
    if (now !== last) return;
    box.querySelectorAll("cuttle-option").forEach((option) => option.remove());
    for (const city of cities) {
      const option = document.createElement("cuttle-option");
      option.value = city;
      option.textContent = city;
      box.append(option);
    }
    box.loading = false;
  });
</script>`;

export const combobox = {
  name: "combobox",
  tags: ["cuttle-option"],
  title: "Combobox",
  category: "Choices",
  examples: [
    {
      title: "Basic",
      text: "Type a part of a name. Capitals and accents do not matter.",
      height: 320,
      code: `${COLUMN}<cuttle-combobox label="Fruit" placeholder="Type a name" clearable>
  ${FRUIT}
</cuttle-combobox>`,
    },
    {
      title: "Several",
      text: "Each one is a chip. Backspace in an empty text goes to the last chip, and removes it.",
      height: 360,
      code: `${COLUMN}<cuttle-combobox label="Fruit" multiple clearable>
  ${FRUIT.replace('value="apple"', 'value="apple" selected').replace('value="mango"', 'value="mango" selected')}
</cuttle-combobox>`,
    },
    {
      title: "Options from a server",
      text: "With filter none, your page listens to cuttle-search and puts other options in it. What is chosen stays chosen.",
      height: 320,
      code: SERVER,
    },
    {
      title: "States and sizes",
      height: 560,
      code: `${COLUMN}<cuttle-combobox label="Error" error="Choose something.">
  ${FRUIT}
</cuttle-combobox>
<cuttle-combobox label="Disabled" value="mango" disabled>
  ${FRUIT}
</cuttle-combobox>
<cuttle-combobox label="Small" size="small" multiple value="mango">
  ${FRUIT}
</cuttle-combobox>
<cuttle-combobox label="Large" size="large" multiple value="mango">
  ${FRUIT}
</cuttle-combobox>`,
    },
    inForm(`<cuttle-combobox name="fruit" label="Fruit" multiple required>
    ${FRUIT}
  </cuttle-combobox>`),
    {
      title: "Changing the look",
      text: "The parts of the chips are here too, with chip- before their names.",
      height: 320,
      code: `${COLUMN}<style>
  cuttle-combobox::part(chip-base) { background: rebeccapurple; color: white; }
  cuttle-combobox::part(empty) { font-style: italic; }
</style>

<cuttle-combobox label="Fruit" multiple value="mango">
  <span slot="empty">We do not sell that. <a href="#ask">Ask for it</a></span>
  ${FRUIT}
</cuttle-combobox>`,
    },
  ],
};

export const checkbox = {
  name: "checkbox",
  title: "Checkbox",
  category: "Choices",
  examples: [
    {
      title: "Basic",
      original: "checkbox-basic",
      code: `${ROW}<cuttle-checkbox>Off</cuttle-checkbox>
<cuttle-checkbox checked>On</cuttle-checkbox>
<cuttle-checkbox indeterminate>Some</cuttle-checkbox>`,
    },
    {
      title: "States",
      code: `${ROW}<cuttle-checkbox disabled>Off</cuttle-checkbox>
<cuttle-checkbox disabled checked>On</cuttle-checkbox>
<cuttle-checkbox error="You have to agree.">I agree</cuttle-checkbox>
<cuttle-checkbox help="Once a week.">Newsletter</cuttle-checkbox>`,
    },
    {
      title: "Intents and sizes",
      code: `${ROW}${INTENTS.map((intent) => `<cuttle-checkbox checked intent="${intent}">${intent}</cuttle-checkbox>`).join("\n")}
<cuttle-checkbox checked size="small">small</cuttle-checkbox>
<cuttle-checkbox checked size="large">large</cuttle-checkbox>`,
    },
    inForm(
      `<cuttle-checkbox name="terms" value="yes" required>I agree to the terms</cuttle-checkbox>`,
    ),
  ],
};

export const radioGroup = {
  name: "radio-group",
  tags: ["cuttle-radio"],
  title: "Radio group",
  category: "Choices",
  examples: [
    {
      title: "Basic",
      original: "radio-group-basic",
      code: `<cuttle-radio-group label="Size" value="m">
  <cuttle-radio value="s">Small</cuttle-radio>
  <cuttle-radio value="m">Medium</cuttle-radio>
  <cuttle-radio value="l" disabled>Large</cuttle-radio>
</cuttle-radio-group>`,
    },
    {
      title: "Beside each other",
      code: `<cuttle-radio-group label="Size" orientation="horizontal" help="You can change it later.">
  <cuttle-radio value="s">Small</cuttle-radio>
  <cuttle-radio value="m">Medium</cuttle-radio>
  <cuttle-radio value="l">Large</cuttle-radio>
</cuttle-radio-group>`,
    },
    {
      title: "States",
      code: `${COLUMN}<cuttle-radio-group label="Error" error="Choose one.">
  <cuttle-radio value="a">One</cuttle-radio>
  <cuttle-radio value="b">Two</cuttle-radio>
</cuttle-radio-group>
<cuttle-radio-group label="Disabled" value="a" disabled>
  <cuttle-radio value="a">One</cuttle-radio>
  <cuttle-radio value="b">Two</cuttle-radio>
</cuttle-radio-group>`,
    },
    inForm(`<cuttle-radio-group name="size" label="Size" required>
    <cuttle-radio value="s">Small</cuttle-radio>
    <cuttle-radio value="m">Medium</cuttle-radio>
  </cuttle-radio-group>`),
  ],
};

export const switchComponent = {
  name: "switch",
  title: "Switch",
  category: "Choices",
  text: "For something that takes effect at once. In a form that is sent later, use a checkbox.",
  examples: [
    {
      title: "Basic",
      original: "switch-basic",
      code: `${ROW}<cuttle-switch>Off</cuttle-switch>
<cuttle-switch checked>On</cuttle-switch>`,
    },
    {
      title: "States",
      code: `${ROW}<cuttle-switch disabled>Off</cuttle-switch>
<cuttle-switch disabled checked>On</cuttle-switch>
<cuttle-switch help="Uses more battery.">Sync</cuttle-switch>`,
    },
    {
      title: "Intents and sizes",
      code: `${ROW}${INTENTS.map((intent) => `<cuttle-switch checked intent="${intent}">${intent}</cuttle-switch>`).join("\n")}
<cuttle-switch checked size="small">small</cuttle-switch>
<cuttle-switch checked size="large">large</cuttle-switch>`,
    },
  ],
};

export const toggleGroup = {
  name: "toggle-group",
  tags: ["cuttle-toggle"],
  title: "Toggle group",
  category: "Choices",
  examples: [
    {
      title: "Basic",
      original: "toggle-group-basic",
      code: `<cuttle-toggle-group aria-label="Dates" value="week">
  <cuttle-toggle value="day">Day</cuttle-toggle>
  <cuttle-toggle value="week">Week</cuttle-toggle>
  <cuttle-toggle value="month">Month</cuttle-toggle>
  <cuttle-toggle value="year" disabled>Year</cuttle-toggle>
</cuttle-toggle-group>`,
    },
    {
      title: "Icons",
      code: `<cuttle-toggle-group aria-label="Align" value="left" required>
  <cuttle-toggle value="left" aria-label="Left">${icon("left")}</cuttle-toggle>
  <cuttle-toggle value="center" aria-label="Center">${icon("center")}</cuttle-toggle>
  <cuttle-toggle value="right" aria-label="Right">${icon("right")}</cuttle-toggle>
</cuttle-toggle-group>`,
    },
    {
      title: "Sizes",
      code: `${COLUMN}${["extra-small", "small", "medium", "large"]
        .map(
          (size) => `<cuttle-toggle-group size="${size}" aria-label="${size}" value="day">
  <cuttle-toggle value="day">Day</cuttle-toggle>
  <cuttle-toggle value="week">Week</cuttle-toggle>
</cuttle-toggle-group>`,
        )
        .join("\n")}`,
    },
    {
      title: "Several, with a label",
      code: `<cuttle-toggle-group label="Toppings" multiple help="As many as you like.">
  <cuttle-toggle value="cheese" selected>Cheese</cuttle-toggle>
  <cuttle-toggle value="olives">Olives</cuttle-toggle>
  <cuttle-toggle value="basil" selected>Basil</cuttle-toggle>
</cuttle-toggle-group>`,
    },
  ],
};

export const slider = {
  name: "slider",
  title: "Slider",
  category: "Choices",
  examples: [
    {
      title: "Basic",
      original: "slider-basic",
      code: `${COLUMN}<cuttle-slider aria-label="Volume" value="40"></cuttle-slider>`,
    },
    {
      title: "Range",
      text: "With end it has two handles.",
      original: "slider-range",
      code: `${COLUMN}<cuttle-slider aria-label="Price" value="20" end="60"></cuttle-slider>`,
    },
    {
      title: "Label and steps",
      code: `${COLUMN}<cuttle-slider
  label="Distance"
  value="10"
  min="5"
  max="50"
  step="5"
  unit=" km"
  show-value
  help="From your home."
></cuttle-slider>
<cuttle-slider label="Disabled" value="40" disabled></cuttle-slider>`,
    },
    {
      title: "Sizes",
      code: `${COLUMN}<cuttle-slider aria-label="Small" size="small" value="30"></cuttle-slider>
<cuttle-slider aria-label="Medium" value="50"></cuttle-slider>
<cuttle-slider aria-label="Large" size="large" value="70"></cuttle-slider>`,
    },
  ],
};

export const fileField = {
  name: "file-field",
  title: "File field",
  category: "Text and files",
  examples: [
    {
      title: "Basic",
      text: "Files can also be dropped on it.",
      original: "file-field-basic",
      code: `${COLUMN}<cuttle-file-field label="Picture" accept="image/*"></cuttle-file-field>
<cuttle-file-field
  label="Documents"
  multiple
  browse-label="Choose files"
  help="PDF or text."
  accept=".pdf,.txt"
></cuttle-file-field>
<cuttle-file-field label="Disabled" disabled></cuttle-file-field>`,
    },
  ],
};

export const calendar = {
  name: "calendar",
  title: "Calendar",
  category: "Dates and times",
  examples: [
    {
      title: "Basic",
      original: "calendar-basic",
      code: `<cuttle-calendar value="2026-12-24"></cuttle-calendar>`,
    },
    {
      title: "Limits and another language",
      code: `<cuttle-calendar
  value="2026-12-24"
  min="2026-12-10"
  max="2027-01-15"
  locale="nb"
></cuttle-calendar>`,
    },
  ],
};

export const datePicker = {
  name: "date-picker",
  title: "Date picker",
  category: "Dates and times",
  examples: [
    {
      title: "Basic",
      text: "Type a date, or press the button. The value is always such as 2026-12-24.",
      height: 480,
      code: `${COLUMN}<cuttle-date-picker label="Birthday"></cuttle-date-picker>
<cuttle-date-picker label="Departure" value="2026-12-24"></cuttle-date-picker>`,
    },
    {
      title: "Limits and other languages",
      height: 480,
      code: `${COLUMN}<cuttle-date-picker
  label="This month"
  value="2026-12-24"
  min="2026-12-01"
  max="2026-12-31"
  help="Only in December."
></cuttle-date-picker>
<cuttle-date-picker label="Datum" locale="de" value="2026-12-24"></cuttle-date-picker>
<cuttle-date-picker label="Disabled" value="2026-12-24" disabled></cuttle-date-picker>`,
    },
    {
      title: "Changing the look",
      text: "The parts of the calendar are here too, with calendar- before their names.",
      height: 420,
      code: `${COLUMN}<style>
  cuttle-date-picker::part(calendar-day-selected) { background: rebeccapurple; color: white; }
  cuttle-date-picker::part(calendar-weekday) { font-style: italic; }
</style>

<cuttle-date-picker label="Departure" value="2026-12-24"></cuttle-date-picker>`,
    },
  ],
};

export const dateRangePicker = {
  name: "date-range-picker",
  tags: ["cuttle-date-shortcut"],
  title: "Date range picker",
  category: "Dates and times",
  examples: [
    {
      title: "Basic",
      text: "Type two dates, or press the button and choose the first and the last day.",
      height: 480,
      code: `${COLUMN}<cuttle-date-range-picker label="Holiday" value="2026-12-24" end="2027-01-03">
</cuttle-date-range-picker>
<cuttle-date-range-picker label="Empty"></cuttle-date-range-picker>`,
    },
    {
      title: "Shortcuts",
      text: "A number counts the days from today, so -29 is 29 days ago. The texts are yours.",
      height: 480,
      code: `${COLUMN}<cuttle-date-range-picker label="Period">
  <cuttle-date-shortcut value="0" end="0">Today</cuttle-date-shortcut>
  <cuttle-date-shortcut value="-6" end="0">Last 7 days</cuttle-date-shortcut>
  <cuttle-date-shortcut value="-29" end="0">Last 30 days</cuttle-date-shortcut>
  <cuttle-date-shortcut value="2026-01-01" end="2026-12-31">2026</cuttle-date-shortcut>
</cuttle-date-range-picker>`,
    },
    {
      title: "Limits and other languages",
      height: 480,
      code: `${COLUMN}<cuttle-date-range-picker
  label="Rent a boat"
  min="2026-12-01"
  max="2027-02-28"
  min-days="2"
  max-days="7"
  help="For 2 to 7 days, this winter."
></cuttle-date-range-picker>
<cuttle-date-range-picker label="Urlaub" locale="de" value="2026-12-24" end="2027-01-03">
</cuttle-date-range-picker>
<cuttle-date-range-picker label="Disabled" value="2026-12-24" end="2027-01-03" disabled>
</cuttle-date-range-picker>`,
    },
    inForm(`<cuttle-date-range-picker name="from" end-name="to" label="Holiday" required>
  </cuttle-date-range-picker>`),
    {
      title: "Changing the look",
      text: "The parts of the calendar are here too, with calendar- before their names.",
      height: 480,
      code: `${COLUMN}<style>
  cuttle-date-range-picker::part(calendar-day-start),
  cuttle-date-range-picker::part(calendar-day-end) { background: rebeccapurple; color: white; }
  cuttle-date-range-picker::part(calendar-day-between) { font-weight: bold; }
</style>

<cuttle-date-range-picker label="Holiday" value="2026-12-24" end="2027-01-03">
</cuttle-date-range-picker>`,
    },
  ],
};

/** Every design to choose a time from, in one of the two pickers. */
const timeViews = (name, text) => {
  const value = name === "time-picker" ? "14:30" : "2026-12-30T14:30";
  const fields = Object.entries({
    tiles: "Tiles, the standard",
    wheels: "Wheels, the standard on a phone",
    clock: "A clock",
    list: "One list",
    arrows: "Numbers with arrows",
    columns: "Lists of hours and minutes",
  }).map(
    ([view, label]) =>
      `<cuttle-${name} time-view="${view}" label="${label}" value="${value}"></cuttle-${name}>`,
  );
  return {
    title: "Designs",
    text,
    // The time is only beside the days when there is room.
    wide: name === "date-time-picker",
    height: 860,
    code: `${COLUMN}${fields.join("\n")}`,
  };
};

export const timePicker = {
  name: "time-picker",
  title: "Time picker",
  category: "Dates and times",
  examples: [
    {
      title: "Basic",
      text: "Type a time, or press the button. The value is always such as 14:30. All hours and minutes show at once, as tiles, and on a phone they are wheels to turn.",
      height: 460,
      code: `${COLUMN}<cuttle-time-picker label="Alarm"></cuttle-time-picker>
<cuttle-time-picker label="Departure" value="14:30" locale="en-GB"></cuttle-time-picker>`,
    },
    timeViews(
      "time-picker",
      "With time-view a page chooses one of six designs. They choose the same times, with the same limits and languages. In the one with a list, one press is enough.",
    ),
    {
      title: "Limits and steps",
      height: 420,
      code: `${COLUMN}<cuttle-time-picker
  label="Appointment"
  locale="en-US"
  min="09:00"
  max="17:00"
  minute-step="15"
  help="Between 9 and 5."
></cuttle-time-picker>
<cuttle-time-picker
  label="Table"
  time-view="list"
  list-step="15"
  min="17:00"
  max="21:30"
  help="One list with a time for every quarter of an hour."
></cuttle-time-picker>`,
    },
    {
      title: "Changing the look",
      text: "Every piece is a part. The texts above the hours and the minutes have a slot each.",
      height: 460,
      code: `${COLUMN}<style>
  cuttle-time-picker::part(cell) { border-radius: 99px; }
  cuttle-time-picker::part(cell-selected) { background: rebeccapurple; color: white; }
  cuttle-time-picker::part(heading) { color: rebeccapurple; }
</style>

<cuttle-time-picker label="Avgang" value="14:30" locale="nb">
  <span slot="hour">Time</span>
  <span slot="minute">Minutt</span>
</cuttle-time-picker>`,
    },
  ],
};

export const dateTimePicker = {
  name: "date-time-picker",
  title: "Date and time picker",
  category: "Dates and times",
  examples: [
    {
      title: "Basic",
      wide: true,
      text: "Type a day with a time, or press the button. The popup stays open until you are done, and each choice counts at once. The value is always such as 2026-12-30T14:30, without a time zone.",
      height: 620,
      code: `${COLUMN}<cuttle-date-time-picker label="Starts" value="2026-12-30T14:30"></cuttle-date-time-picker>
<cuttle-date-time-picker label="Ends"></cuttle-date-time-picker>`,
    },
    timeViews(
      "date-time-picker",
      "With time-view a page chooses one of six designs, the same as in the time picker. The time is beside the days, and where there is no room for that they have a tab each.",
    ),
    {
      title: "With seconds",
      wide: true,
      text: "For data. Any second can be typed, and every fifth can be chosen, or what you say.",
      height: 620,
      code: `${COLUMN}<cuttle-date-time-picker
  label="Measured at"
  value="2026-12-30T14:30:15"
  seconds
  second-step="15"
></cuttle-date-time-picker>`,
    },
    {
      title: "Limits and other languages",
      text: "On the first and the last day only the times that are allowed can be chosen. The button Now is there when this moment is allowed.",
      height: 620,
      code: `${COLUMN}<cuttle-date-time-picker
  label="Pick it up"
  value="2026-12-28T12:00"
  min="2026-12-28T09:30"
  max="2026-12-30T17:00"
  minute-step="15"
  help="Until Wednesday at 5."
></cuttle-date-time-picker>
<cuttle-date-time-picker
  label="Beginn"
  locale="de"
  value="2026-12-30T14:30"
  now-label="Jetzt"
  done-label="Fertig"
></cuttle-date-time-picker>
<cuttle-date-time-picker label="Disabled" value="2026-12-30T14:30" disabled></cuttle-date-time-picker>`,
    },
    {
      ...inForm(
        `<cuttle-date-time-picker name="start" label="Starts" required></cuttle-date-time-picker>`,
      ),
      height: 620,
    },
    {
      title: "Changing the look",
      text: "It has the parts of the date picker and of the time picker.",
      height: 560,
      code: `${COLUMN}<style>
  cuttle-date-time-picker::part(calendar-day-selected),
  cuttle-date-time-picker::part(cell-selected),
  cuttle-date-time-picker::part(done-base) { background: rebeccapurple; color: white; }
</style>

<cuttle-date-time-picker label="Starts" value="2026-12-30T14:30"></cuttle-date-time-picker>`,
    },
  ],
};
