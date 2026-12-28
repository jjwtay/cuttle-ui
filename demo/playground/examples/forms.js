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
  category: "Forms",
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
  ],
};

export const textarea = {
  name: "textarea",
  title: "Textarea",
  category: "Forms",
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
  category: "Forms",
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
  ],
};

export const checkbox = {
  name: "checkbox",
  title: "Checkbox",
  category: "Forms",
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
  category: "Forms",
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
  category: "Forms",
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
