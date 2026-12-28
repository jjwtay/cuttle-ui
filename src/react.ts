/**
 * The types of the components for JSX in React 19. Import `cuttle-ui/react` once, as a type. It has no
 * code.
 */
import type { ClassAttributes, HTMLAttributes } from "react";

import type { CuttleAlert } from "./alert.js";
import type { CuttleBadge } from "./badge.js";
import type { CuttleButton } from "./button.js";
import type { CuttleCard } from "./card.js";
import type { CuttleCheckbox } from "./checkbox.js";
import type { CuttleDialog, DialogCloseReason } from "./dialog.js";
import type { CuttleMenu, CuttleMenuDivider, CuttleMenuGroup, CuttleMenuItem } from "./menu.js";
import type { CuttleProgress } from "./progress.js";
import type { CuttleRadio, CuttleRadioGroup } from "./radio-group.js";
import type { CuttleOption, CuttleSelect } from "./select.js";
import type { CuttleSwitch } from "./switch.js";
import type { CuttleTab, CuttleTabPanel, CuttleTabs } from "./tabs.js";
import type { CuttleTextField } from "./text-field.js";
import type { CuttleTextarea } from "./textarea.js";
import type { CuttleToast, CuttleToaster } from "./toast.js";
import type { CuttleTooltip } from "./tooltip.js";

/** The properties `Name` of `Element`, next to what every element has. */
type Props<Element, Name extends keyof Element = never, Events = unknown> = Omit<
  HTMLAttributes<Element>,
  Name
> &
  ClassAttributes<Element> &
  Partial<Pick<Element, Name>> &
  Partial<Events>;

/** React listens to `cuttle-close` with the property `oncuttle-close`. */
interface Closing<Detail = null> {
  "oncuttle-close": (event: CustomEvent<Detail>) => void;
}
interface DialogEvents extends Closing<{ readonly reason: DialogCloseReason }> {
  "oncuttle-closed": (event: CustomEvent) => void;
}
interface MenuEvents extends Closing {
  "oncuttle-open": (event: CustomEvent) => void;
  "oncuttle-select": (event: CustomEvent<{ readonly value: string }>) => void;
}

type FormName = "name" | "disabled" | "required" | "help" | "error";
type FieldName = FormName | "label" | "size" | "placeholder";
type TextName = FieldName | "value" | "readOnly" | "minLength" | "maxLength" | "autocomplete";
type ToggleName = FormName | "checked" | "value" | "size" | "intent";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "cuttle-alert": Props<CuttleAlert, "intent" | "closable" | "closeLabel", Closing>;
      "cuttle-badge": Props<CuttleBadge, "intent" | "variant" | "size">;
      "cuttle-button": Props<
        CuttleButton,
        "intent" | "variant" | "size" | "type" | "disabled" | "iconOnly" | "name" | "value"
      >;
      "cuttle-card": Props<CuttleCard>;
      "cuttle-checkbox": Props<CuttleCheckbox, ToggleName | "indeterminate">;
      "cuttle-dialog": Props<
        CuttleDialog,
        "open" | "closable" | "closeLabel" | "label",
        DialogEvents
      >;
      "cuttle-menu": Props<CuttleMenu, "open" | "align" | "label" | "backLabel", MenuEvents>;
      "cuttle-menu-divider": Props<CuttleMenuDivider>;
      "cuttle-menu-group": Props<CuttleMenuGroup, "label">;
      "cuttle-menu-item": Props<
        CuttleMenuItem,
        "value" | "type" | "checked" | "disabled" | "intent"
      >;
      "cuttle-option": Props<CuttleOption, "value" | "disabled"> & { selected?: boolean };
      "cuttle-progress": Props<
        CuttleProgress,
        "shape" | "value" | "max" | "label" | "intent" | "size"
      >;
      "cuttle-radio": Props<CuttleRadio, "value" | "disabled">;
      "cuttle-radio-group": Props<
        CuttleRadioGroup,
        FormName | "label" | "value" | "size" | "intent" | "orientation"
      >;
      "cuttle-select": Props<CuttleSelect, FieldName | "value" | "values" | "multiple">;
      "cuttle-switch": Props<CuttleSwitch, ToggleName>;
      "cuttle-tab": Props<CuttleTab, "value" | "disabled">;
      "cuttle-tab-panel": Props<CuttleTabPanel, "value">;
      "cuttle-tabs": Props<CuttleTabs, "value" | "label" | "intent">;
      "cuttle-text-field": Props<
        CuttleTextField,
        TextName | "type" | "min" | "max" | "step" | "pattern" | "inputMode"
      >;
      "cuttle-textarea": Props<CuttleTextarea, TextName | "rows" | "resize">;
      "cuttle-toast": Props<
        CuttleToast,
        "intent" | "duration" | "closable" | "closeLabel",
        Closing
      >;
      "cuttle-toaster": Props<CuttleToaster, "placement" | "label">;
      "cuttle-tooltip": Props<CuttleTooltip, "content" | "side" | "delay">;
    }
  }
}
