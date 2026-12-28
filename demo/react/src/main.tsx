/** Cuttle in React 19: values, events, a list, a form, and a select of Material UI in our dialog. */
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import "cuttle-ui/button.js";
import "cuttle-ui/checkbox.js";
import "cuttle-ui/dialog.js";
import type * as _types from "cuttle-ui/react";
import "cuttle-ui/select.js";
import "cuttle-ui/text-field.js";
import { useState } from "react";
import { createRoot } from "react-dom/client";

import "../../shared.css";
import { KINDS, showTheme, THEMES } from "../../shared.ts";

const EMPTY = { name: "", kind: "", agree: false };

const App = () => {
  const [data, setData] = useState(EMPTY);
  const [sent, setSent] = useState("");
  const [open, setOpen] = useState(false);
  const change = (part: Partial<typeof EMPTY>) => setData((old) => ({ ...old, ...part }));

  return (
    <main>
      <cuttle-select
        label="Theme"
        value={THEMES[0].name}
        onChange={(event) => showTheme(event.currentTarget.value)}
      >
        {THEMES.map(({ name }) => (
          <cuttle-option key={name} value={name}>
            {name}
          </cuttle-option>
        ))}
      </cuttle-select>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(JSON.stringify([...new FormData(event.currentTarget)]));
        }}
      >
        <cuttle-text-field
          name="name"
          label="Name"
          required
          value={data.name}
          onInput={(event) => change({ name: event.currentTarget.value })}
        />
        <cuttle-select
          name="kind"
          label="Kind"
          value={data.kind}
          onChange={(event) => change({ kind: event.currentTarget.value })}
        >
          {KINDS.map(({ value, label }) => (
            <cuttle-option key={value} value={value}>
              {label}
            </cuttle-option>
          ))}
        </cuttle-select>
        <cuttle-checkbox
          name="agree"
          checked={data.agree}
          onChange={(event) => change({ agree: event.currentTarget.checked })}
        >
          I agree
        </cuttle-checkbox>
        <cuttle-button type="submit" intent="primary">
          Send
        </cuttle-button>
      </form>
      <cuttle-button onClick={() => setData({ name: "Ada", kind: "home", agree: true })}>
        Fill in
      </cuttle-button>
      <cuttle-button onClick={() => setOpen(true)}>Open</cuttle-button>
      <cuttle-dialog open={open} closable oncuttle-close={() => setOpen(false)}>
        <span slot="title">A dialog</span>
        {/* Its list has to be in the dialog: the rest of the page cannot be used while it is open. */}
        <Select defaultValue="one" MenuProps={{ disablePortal: true }}>
          <MenuItem value="one">One</MenuItem>
          <MenuItem value="two">Two</MenuItem>
        </Select>
      </cuttle-dialog>
      <output id="state">{JSON.stringify(data)}</output>
      <output id="sent">{sent}</output>
      <output id="open">{String(open)}</output>
    </main>
  );
};

showTheme(THEMES[0].name);
createRoot(document.querySelector("#app")!).render(<App />);
