/** The examples of what chooses a color. */
import { COLUMN } from "./shared.js";

const DESIGNS = {
  area: "Area, the standard",
  swatches: "Swatches",
  shades: "Shades",
  grid: "Grid",
  wheel: "Wheel",
  sliders: "Sliders",
};
const designs = (draw) =>
  Object.entries(DESIGNS)
    .map(([view, label]) => draw(view, label))
    .join("\n");

export const colorPicker = {
  name: "color-picker",
  title: "Color picker",
  category: "Colors",
  examples: [
    {
      title: "Basic",
      text: "Type a color, or press the button. A reader can write it as CSS does, such as gold or rgb(1, 2, 3). The value is always a code such as #2885fd.",
      height: 460,
      code: `${COLUMN}<cuttle-color-picker label="Color of the line" value="#2885fd"></cuttle-color-picker>
<cuttle-color-picker label="Background" help="Leave it empty for none."></cuttle-color-picker>`,
    },
    {
      title: "Designs",
      text: "With color-view a page chooses one of six designs. They all give the same value. In the designs swatches and grid one press is enough.",
      height: 860,
      code: `${COLUMN}${designs(
        (view, label) =>
          `<cuttle-color-picker color-view="${view}" label="${label}" value="#2885fd"></cuttle-color-picker>`,
      )}`,
    },
    {
      title: "Your own colors",
      text: "They replace ours in the design swatches, and are under the area, the wheel and the sliders. From JavaScript they can have names, for a screen reader and the mouse.",
      height: 460,
      code: `${COLUMN}<cuttle-color-picker
  label="Label"
  color-view="swatches"
  swatches="#0b6e4f #08a045 #6bbf59 #e4572e #f3a712 #29335c"
  value="#08a045"
></cuttle-color-picker>
<cuttle-color-picker id="brand" label="Any color, or one of ours" value="#e4572e"></cuttle-color-picker>

<script type="module">
  document.querySelector("#brand").swatches = [
    { value: "#e4572e", label: "Sunset" },
    { value: "#29335c", label: "Night" },
    { value: "#f3a712", label: "Honey" },
  ];
</script>`,
    },
    {
      title: "Opacity",
      text: "With alpha a color can let something through. Its code then has two more digits.",
      height: 480,
      code: `${COLUMN}<cuttle-color-picker label="Highlight" value="#f3a71280" alpha></cuttle-color-picker>`,
    },
    {
      title: "Sizes and states",
      height: 460,
      code: `${COLUMN}<cuttle-color-picker label="Small" size="small" value="#08a045"></cuttle-color-picker>
<cuttle-color-picker label="Large" size="large" value="#08a045"></cuttle-color-picker>
<cuttle-color-picker label="Required" required></cuttle-color-picker>
<cuttle-color-picker label="Error" value="#ffffff" error="White cannot be seen on this page."></cuttle-color-picker>
<cuttle-color-picker label="Disabled" value="#08a045" disabled></cuttle-color-picker>`,
    },
    {
      title: "In a form",
      text: "Send it empty to see how a problem is shown.",
      height: 460,
      code: `<form>
  <cuttle-color-picker name="color" label="Color" required></cuttle-color-picker>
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
</script>`,
    },
    {
      title: "Changing the look",
      text: "Every piece is a part.",
      height: 460,
      code: `${COLUMN}<style>
  cuttle-color-picker::part(sample) { border-radius: 50%; }
  cuttle-color-picker::part(area) { height: 220px; border-radius: 0; }
  cuttle-color-picker::part(rail) { border-radius: 4px; }
</style>

<cuttle-color-picker label="Color" value="#08a045"></cuttle-color-picker>`,
    },
  ],
};

export const colorPanel = {
  name: "color-panel",
  title: "Color panel",
  category: "Colors",
  examples: [
    {
      title: "Designs",
      wide: true,
      text: "Stays open on the page. The color picker has it in its popup. With color-view a page chooses one of six designs.",
      height: 760,
      code: `<style>
  body { display: grid; grid-template-columns: repeat(auto-fill, 288px); gap: 32px; }
  h3 { margin: 0 0 12px; font: 500 0.875rem var(--cuttle-font-family); }
</style>

${designs(
  (view, label) =>
    `<div><h3>${label}</h3><cuttle-color-panel color-view="${view}" label="${label}" value="#2885fd"></cuttle-color-panel></div>`,
)}`,
    },
    {
      title: "In a toolbar",
      text: "Put it in a popover for a small button with a color. The page hears input while a reader drags, and change when they let go.",
      height: 460,
      code: `<cuttle-toolbar side="top" label="Drawing">
  <cuttle-button variant="text">Move</cuttle-button>
  <cuttle-popover label="Color">
    <cuttle-button slot="trigger" variant="text" icon-only aria-label="Color">
      <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" /></svg>
    </cuttle-button>
    <cuttle-color-panel color-view="shades" value="#ed4042"></cuttle-color-panel>
  </cuttle-popover>
</cuttle-toolbar>

<script type="module">
  const panel = document.querySelector("cuttle-color-panel");
  const show = () => (document.querySelector("rect").style.fill = panel.value);
  panel.addEventListener("input", show);
  show();
</script>`,
    },
    {
      title: "Your own colors, and opacity",
      height: 460,
      code: `<cuttle-color-panel
  label="Color"
  color-view="wheel"
  value="#29335c"
  alpha
  swatches="#0b6e4f #08a045 #6bbf59 #e4572e #f3a712 #29335c white"
></cuttle-color-panel>`,
    },
    {
      title: "In another language",
      text: "All texts are in the property labels. Most are for a screen reader. The names above the sliders also have a slot each.",
      height: 360,
      code: `<cuttle-color-panel color-view="sliders" value="#08a045"></cuttle-color-panel>

<script type="module">
  document.querySelector("cuttle-color-panel").labels = {
    red: "Rød",
    green: "Grønn",
    blue: "Blå",
    code: "Fargekode",
    dropper: "Hent en farge fra skjermen",
  };
</script>`,
    },
  ],
};
