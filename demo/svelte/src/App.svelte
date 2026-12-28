<!-- Cuttle in Svelte 5: values, events, a list and a form. -->
<script lang="ts">
  import "cuttle-ui/button.js";
  import "cuttle-ui/checkbox.js";
  import "cuttle-ui/dialog.js";
  import "cuttle-ui/select.js";
  import "cuttle-ui/text-field.js";

  import { KINDS, showTheme, THEMES } from "../../shared.ts";

  let data = $state({ name: "", kind: "", agree: false });
  let sent = $state("");
  let open = $state(false);
  const send = (event: SubmitEvent) => {
    event.preventDefault();
    sent = JSON.stringify([...new FormData(event.target as HTMLFormElement)]);
  };
  showTheme(THEMES[0].name);
</script>

<main>
  <cuttle-select
    label="Theme"
    value={THEMES[0].name}
    onchange={(event) => showTheme(event.target.value)}
  >
    {#each THEMES as { name } (name)}
      <cuttle-option value={name}>{name}</cuttle-option>
    {/each}
  </cuttle-select>
  <form onsubmit={send}>
    <cuttle-text-field
      name="name"
      label="Name"
      required
      value={data.name}
      oninput={(event) => (data.name = event.target.value)}
    ></cuttle-text-field>
    <cuttle-select
      name="kind"
      label="Kind"
      value={data.kind}
      onchange={(event) => (data.kind = event.target.value)}
    >
      {#each KINDS as { value, label } (value)}
        <cuttle-option {value}>{label}</cuttle-option>
      {/each}
    </cuttle-select>
    <cuttle-checkbox
      name="agree"
      checked={data.agree}
      onchange={(event) => (data.agree = event.target.checked)}
    >
      I agree
    </cuttle-checkbox>
    <cuttle-button type="submit" intent="primary">Send</cuttle-button>
  </form>
  <cuttle-button onclick={() => (data = { name: "Ada", kind: "home", agree: true })}>
    Fill in
  </cuttle-button>
  <cuttle-button onclick={() => (open = true)}>Open</cuttle-button>
  <cuttle-dialog {open} closable oncuttle-close={() => (open = false)}>
    <span slot="title">A dialog</span>
  </cuttle-dialog>
  <output id="state">{JSON.stringify(data)}</output>
  <output id="sent">{sent}</output>
  <output id="open">{open}</output>
</main>
