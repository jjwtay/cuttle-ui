/** The examples of what tells the reader something. */
import { COLUMN, INTENTS, ROW } from "./shared.js";

const MESSAGES = {
  info: "A new version is ready.",
  success: "Your changes are saved.",
  warning: "Your trial ends tomorrow.",
  danger: "The file could not be saved.",
};

export const alert = {
  name: "alert",
  title: "Alert",
  category: "Feedback",
  examples: [
    {
      title: "Basic",
      original: "alert-basic",
      code: `${COLUMN.replace("360", "560")}${Object.entries(MESSAGES)
        .map(([intent, text]) => `<cuttle-alert intent="${intent}">${text}</cuttle-alert>`)
        .join("\n")}`,
    },
    {
      title: "Title and buttons",
      code: `${COLUMN.replace("360", "560")}<cuttle-alert intent="danger" closable>
  <span slot="title">Payment failed</span>
  Your card has expired.
</cuttle-alert>
<cuttle-alert intent="info">
  A new version is ready.
  <cuttle-button slot="end" size="small" variant="text">Update</cuttle-button>
</cuttle-alert>`,
    },
  ],
};

export const toast = {
  name: "toast",
  tags: ["cuttle-toaster"],
  title: "Toast",
  category: "Feedback",
  examples: [
    {
      title: "Basic",
      text: "It stays for 5 seconds, and waits while the mouse is on it.",
      original: "toast-basic",
      height: 260,
      code: `<cuttle-button>Show a toast</cuttle-button>

<script type="module">
  import { toast } from "cuttle-ui/toast.js";

  const show = () => toast("Your changes are saved.");
  document.querySelector("cuttle-button").addEventListener("click", show);
  show();
</script>`,
    },
    {
      title: "Intents, a title and an action",
      height: 420,
      code: `${ROW}${Object.keys(MESSAGES)
        .map((intent) => `<cuttle-button data-intent="${intent}">${intent}</cuttle-button>`)
        .join("\n")}

<script type="module">
  import { toast } from "cuttle-ui/toast.js";

  for (const button of document.querySelectorAll("cuttle-button"))
    button.addEventListener("click", () =>
      toast("This is the message.", {
        intent: button.dataset.intent,
        title: "This is the title",
        action: { label: "Undo", onClick: () => toast("Undone") },
        placement: "bottom",
      }),
    );
</script>`,
    },
  ],
};

export const badge = {
  name: "badge",
  title: "Badge",
  category: "Content",
  examples: [
    {
      title: "Variants and intents",
      original: "badge-basic",
      code: `<style>
  body { display: grid; grid-template-columns: repeat(3, max-content); gap: 12px; }
</style>

${INTENTS.map((intent) =>
  ["solid", "soft", "outline"]
    .map(
      (variant) => `<cuttle-badge intent="${intent}" variant="${variant}">${intent}</cuttle-badge>`,
    )
    .join("\n"),
).join("\n\n")}`,
    },
    {
      title: "Sizes",
      code: `${ROW}<cuttle-badge size="small">3</cuttle-badge>
<cuttle-badge>New</cuttle-badge>
<cuttle-badge size="large">Large</cuttle-badge>`,
    },
  ],
};

export const progress = {
  name: "progress",
  title: "Progress",
  category: "Feedback",
  examples: [
    {
      title: "Bar",
      original: "progress-bar",
      code: `${COLUMN}<cuttle-progress value="60" label="Upload"></cuttle-progress>
<cuttle-progress label="Loading"></cuttle-progress>`,
    },
    {
      title: "Circle",
      text: "Without a value it is a spinner.",
      original: "progress-circle",
      code: `${ROW}<cuttle-progress shape="circle" label="Loading"></cuttle-progress>
<cuttle-progress shape="circle" value="70" label="Upload"></cuttle-progress>`,
    },
    {
      title: "Sizes and intents",
      code: `${COLUMN}${["small", "medium", "large"]
        .map(
          (size) => `<cuttle-progress size="${size}" value="50" label="${size}"></cuttle-progress>`,
        )
        .join("\n")}
${INTENTS.map((intent) => `<cuttle-progress intent="${intent}" value="70" label="${intent}"></cuttle-progress>`).join("\n")}
<div>
  <cuttle-progress shape="circle" size="small" label="Loading"></cuttle-progress>
  <cuttle-progress shape="circle" size="large" label="Loading"></cuttle-progress>
</div>`,
    },
  ],
};

export const skeleton = {
  name: "skeleton",
  title: "Skeleton",
  category: "Feedback",
  examples: [
    {
      title: "Basic",
      original: "skeleton-basic",
      code: `<div aria-busy="true" style="display: flex; gap: 16px; max-width: 320px">
  <cuttle-skeleton shape="circle"></cuttle-skeleton>
  <div style="flex: 1">
    <cuttle-skeleton></cuttle-skeleton>
    <cuttle-skeleton style="width: 60%"></cuttle-skeleton>
  </div>
</div>`,
    },
    {
      title: "Box",
      code: `<cuttle-skeleton shape="box" style="max-width: 320px"></cuttle-skeleton>`,
    },
  ],
};
