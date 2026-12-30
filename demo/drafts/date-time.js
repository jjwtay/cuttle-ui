/** Draws a field with a day and a time, which the player uses twice. */
import { icon, make } from "./icons.js";

const two = (number) => String(number).padStart(2, "0");
const dayOf = (date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
const write = (date, seconds) =>
  date.toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: seconds ? "medium" : "short",
  });

/** A field. `time` is in milliseconds, as in the data grid. `change` gets the new one. */
export const dateTime = ({ label, time, seconds = false, size = "medium", change = () => {} }) => {
  let date = new Date(time);
  const parts = [
    ["Hour", 24, 1, "Hours"],
    ["Minute", 60, 5, "Minutes"],
    ...(seconds ? [["Second", 60, 5, "Seconds"]] : []),
  ];
  const field =
    make(`<cuttle-popover class="date-time" label="${label}"${seconds ? " data-seconds" : ""}>
    <cuttle-text-field slot="trigger" label="${label}" size="${size}">
      ${icon("calendar", "end")}
    </cuttle-text-field>
    <div class="when">
      <cuttle-calendar></cuttle-calendar>
      <div class="times">
        ${parts
          .map(
            ([name, count, step]) =>
              `<div class="column" role="listbox" aria-label="${name}">${Array.from(
                { length: count / step },
                (_, index) =>
                  `<button type="button" role="option" data-value="${index * step}">${two(index * step)}</button>`,
              ).join("")}</div>`,
          )
          .join("")}
      </div>
      <footer>
        <cuttle-button size="small" variant="text" data-now>Now</cuttle-button>
        <cuttle-button size="small" data-done>Done</cuttle-button>
      </footer>
    </div>
  </cuttle-popover>`);
  const text = field.querySelector("cuttle-text-field");
  const calendar = field.querySelector("cuttle-calendar");
  const columns = [...field.querySelectorAll(".column")];
  const show = () => {
    text.value = write(date, seconds);
    calendar.value = dayOf(date);
    for (const [index, column] of columns.entries()) {
      const [, , step, unit] = parts[index];
      const now = Math.floor(date[`get${unit}`]() / step) * step;
      for (const one of column.children)
        one.ariaSelected = String(Number(one.dataset.value) === now);
    }
  };
  const set = (next) => {
    date = next;
    show();
    change(date.getTime());
  };
  calendar.addEventListener("change", (event) => {
    event.stopPropagation();
    const [year, month, day] = calendar.value.split("-").map(Number);
    const next = new Date(date);
    next.setFullYear(year, month - 1, day);
    set(next);
  });
  for (const [index, column] of columns.entries())
    column.addEventListener("click", ({ target }) => {
      if (!target.dataset.value) return;
      const next = new Date(date);
      next[`set${parts[index][3]}`](Number(target.dataset.value));
      set(next);
    });
  field.addEventListener("cuttle-open", () =>
    requestAnimationFrame(() => {
      for (const column of columns) {
        const chosen = column.querySelector('[aria-selected="true"]');
        column.scrollTop = (chosen?.offsetTop ?? 0) - column.offsetTop - 130;
      }
    }),
  );
  field.querySelector("[data-now]").addEventListener("click", () => set(new Date()));
  field.querySelector("[data-done]").addEventListener("click", () => field.close());
  // The app changes it, such as when an edge of the period is dragged.
  field.setTime = (next) => {
    date = new Date(next);
    show();
  };
  show();
  return field;
};

export const draw = (stage) => {
  const time = new Date(2026, 11, 30, 14, 30).getTime();
  stage.append(
    dateTime({ label: "Starts", time }),
    dateTime({ label: "Measured at, with seconds", time: time + 15_000, seconds: true }),
  );
};
