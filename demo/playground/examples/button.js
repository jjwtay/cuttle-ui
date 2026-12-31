/** The examples of the button. */
import { icon as shape, INTENTS } from "./shared.js";

const VARIANTS = ["solid", "soft", "outline", "text"];
const icon = (slot) => shape("plus", slot);

export const button = {
  name: "button",
  title: "Button",
  category: "Actions",
  examples: [
    {
      title: "Basic",
      text: "A button is neutral and solid by default, so one that stands out is always a choice.",
      original: "button-basic",
      code: `<cuttle-button intent="primary">Save</cuttle-button>
<cuttle-button>Cancel</cuttle-button>`,
    },
    {
      title: "Variants and intents",
      text: "Every theme has all of these. The original shows only the ones that the framework has.",
      original: "button-variants",
      code: `<style>
  body { display: grid; grid-template-columns: repeat(4, max-content); gap: 12px; }
  @media (max-width: 480px) { body { grid-template-columns: repeat(2, max-content); } }
</style>

${INTENTS.map((intent) =>
  VARIANTS.map(
    (variant) => `<cuttle-button intent="${intent}" variant="${variant}">${intent}</cuttle-button>`,
  ).join("\n"),
).join("\n\n")}`,
    },
    {
      title: "Sizes",
      text: "Extra small is 24px high in every theme. It is for a mouse, in an app that has little room.",
      original: "button-sizes",
      code: `<cuttle-button intent="primary" size="extra-small">Extra small</cuttle-button>
<cuttle-button intent="primary" size="small">Small</cuttle-button>
<cuttle-button intent="primary">Medium</cuttle-button>
<cuttle-button intent="primary" size="large">Large</cuttle-button>`,
    },
    {
      title: "Icons",
      text: "Any icon works. A button with only an icon needs an aria-label.",
      original: "button-icons",
      code: `<cuttle-button intent="primary">
  ${icon("start")}
  Add
</cuttle-button>

<cuttle-button variant="outline">
  Add
  ${icon("end")}
</cuttle-button>

<cuttle-button variant="text" icon-only aria-label="Add">
  ${icon("")}
</cuttle-button>`,
    },
    {
      title: "Active",
      text: "A button with active stays pressed, for something that is on. Your page sets and removes it. Try the theme 3D (custom), where it stays down.",
      code: `${VARIANTS.map(
        (variant) =>
          `<cuttle-button intent="primary" variant="${variant}" active>${variant}</cuttle-button>`,
      ).join("\n")}

<p>Click to turn it on and off:</p>
<cuttle-button id="mute" intent="primary">Mute</cuttle-button>

<script type="module">
  const mute = document.querySelector("#mute");
  mute.addEventListener("click", () => {
    mute.active = !mute.active;
  });
</script>`,
    },
    {
      title: "Disabled",
      original: "button-disabled",
      code: VARIANTS.map(
        (variant) =>
          `<cuttle-button intent="primary" variant="${variant}" disabled>${variant}</cuttle-button>`,
      ).join("\n"),
    },
    {
      title: "In a form",
      text: 'type="submit" sends the form, together with the name and value of the button.',
      code: `<form>
  <cuttle-text-field name="city" label="City" value="Oslo"></cuttle-text-field><br />
  <cuttle-button type="submit" intent="primary" name="action" value="save">Save</cuttle-button>
  <cuttle-button type="reset">Reset</cuttle-button>
</form>
<output></output>

<script type="module">
  document.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    document.querySelector("output").textContent = JSON.stringify(Object.fromEntries(data));
  });
</script>`,
    },
    {
      title: "A dark section in a page",
      text: "A color theme works on any element.",
      code: `<cuttle-button intent="primary" variant="outline">Outside</cuttle-button>

<div data-cuttle-color="dark" style="display: inline-block; padding: 16px;
  background: var(--cuttle-color-surface)">
  <cuttle-button intent="primary" variant="outline">Inside</cuttle-button>
</div>`,
    },
    {
      title: "Changing the look",
      text: "Change a variable for everything, or a part for one button.",
      code: `<style>
  .brand { --cuttle-color-primary: #7c3aed; --cuttle-color-on-primary: white; }
  .wide::part(base) { padding-inline: 48px; border-radius: 99px; }
</style>

<cuttle-button class="brand" intent="primary">Brand</cuttle-button>
<cuttle-button class="wide" intent="primary">Wide</cuttle-button>`,
    },
  ],
};

export const buttonGroup = {
  name: "button-group",
  title: "Button group",
  category: "Actions",
  examples: [
    {
      title: "Basic",
      original: "button-group-basic",
      code: `<cuttle-button-group label="Dates">
  <cuttle-button variant="outline">Day</cuttle-button>
  <cuttle-button variant="outline">Week</cuttle-button>
  <cuttle-button variant="outline">Month</cuttle-button>
</cuttle-button-group>`,
    },
    {
      title: "Split button",
      text: "A button for what people do most, and a menu with the rest.",
      original: "button-group-split",
      height: 200,
      code: `<cuttle-button-group label="Save">
  <cuttle-button intent="primary">Save</cuttle-button>
  <cuttle-menu align="end" label="More ways to save">
    <cuttle-button slot="trigger" intent="primary" icon-only aria-label="More ways to save">
      ${shape("down")}
    </cuttle-button>
    <cuttle-menu-item value="copy">Save a copy</cuttle-menu-item>
    <cuttle-menu-item value="close">Save and close</cuttle-menu-item>
  </cuttle-menu>
</cuttle-button-group>`,
    },
  ],
};
