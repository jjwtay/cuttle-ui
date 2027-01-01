/**
 * The types of the components for JSX in React 19. Import `cuttle-ui/react` once, as a type. It has no
 * code.
 */
import type { ClassAttributes, HTMLAttributes } from "react";

import type { CuttleAccordion, CuttleAccordionItem } from "./accordion.js";
import type { CuttleAlert } from "./alert.js";
import type { CuttleAppBar } from "./app-bar.js";
import type { CuttleAvatar } from "./avatar.js";
import type { CuttleBadge } from "./badge.js";
import type { CuttleBreadcrumb, CuttleBreadcrumbItem } from "./breadcrumb.js";
import type { CuttleButton } from "./button.js";
import type { CuttleButtonGroup } from "./button-group.js";
import type { CuttleCalendar } from "./calendar.js";
import type { CuttleCard } from "./card.js";
import type { CuttleCarousel, CuttleCarouselItem } from "./carousel.js";
import type { ChartClickDetail, CuttleChart } from "./chart.js";
import type { CuttleCheckbox } from "./checkbox.js";
import type { CuttleChip } from "./chip.js";
import type { CuttleColorPanel } from "./color-panel.js";
import type { CuttleColorPicker } from "./color-picker.js";
import type { ComboboxSearchDetail, CuttleCombobox } from "./combobox.js";
import type {
  CuttleDataGrid,
  CuttleGridHeader,
  GridClickDetail,
  GridExportDetail,
  GridFilterDetail,
  GridLoadDetail,
  GridPageDetail,
  GridReorderDetail,
  GridResizeDetail,
  GridSortDetail,
  GridStateDetail,
} from "./data-grid.js";
import type {
  CuttleDataTree,
  DataTreeChangeDetail,
  DataTreeClickDetail,
  DataTreeLoadDetail,
  DataTreeMoveDetail,
  DataTreePageDetail,
  DataTreeSelectDetail,
  DataTreeToggleDetail,
} from "./data-tree.js";
import type { CuttleDatePicker } from "./date-picker.js";
import type { CuttleDateRangePicker, CuttleDateShortcut } from "./date-range-picker.js";
import type { CuttleDateTimePicker } from "./date-time-picker.js";
import type { CuttleDialog, DialogCloseReason } from "./dialog.js";
import type { CuttleDivider } from "./divider.js";
import type { CuttleDonut, DonutClickDetail } from "./donut.js";
import type { CuttleDrawer } from "./drawer.js";
import type { CuttleFileField, FileRejectDetail } from "./file-field.js";
import type { CuttleList, CuttleListItem } from "./list.js";
import type { CuttleMenu, CuttleMenuDivider, CuttleMenuGroup, CuttleMenuItem } from "./menu.js";
import type { CuttleMeter } from "./meter.js";
import type { CuttleNav, CuttleNavGroup, CuttleNavItem } from "./nav.js";
import type { CuttlePagination } from "./pagination.js";
import type { CuttlePlayer, PlayerPeriodDetail, PlayerTimeDetail } from "./player.js";
import type { CuttlePopover } from "./popover.js";
import type { CuttleProgress } from "./progress.js";
import type { CuttleRadio, CuttleRadioGroup } from "./radio-group.js";
import type { CuttleRefresh } from "./refresh.js";
import type { CuttleOption, CuttleSelect } from "./select.js";
import type {
  CuttleRibbon,
  CuttleRibbonGroup,
  CuttleRibbonItem,
  CuttleRibbonTab,
  RibbonLayoutDetail,
  RibbonTabDetail,
} from "./ribbon.js";
import type { CuttleSheet, SheetCloseReason } from "./sheet.js";
import type { CuttleSkeleton } from "./skeleton.js";
import type { CuttleSparkline } from "./sparkline.js";
import type { CuttleSlider } from "./slider.js";
import type { CuttleSwipe, CuttleSwipeAction, SwipeSelectDetail } from "./swipe.js";
import type { CuttleSwitch } from "./switch.js";
import type { CuttleTabBar, CuttleTabBarItem } from "./tab-bar.js";
import type { CuttleTable } from "./table.js";
import type { CuttleTab, CuttleTabPanel, CuttleTabs } from "./tabs.js";
import type { CuttleTextField } from "./text-field.js";
import type { CuttleTextarea } from "./textarea.js";
import type { CuttleTimePicker } from "./time-picker.js";
import type { CuttleToast, CuttleToaster } from "./toast.js";
import type { CuttleToggle, CuttleToggleGroup } from "./toggle-group.js";
import type { CuttleToolbar } from "./toolbar.js";
import type { CuttleTooltip } from "./tooltip.js";
import type { CuttleTree, CuttleTreeItem, TreeLoadDetail, TreeToggleDetail } from "./tree.js";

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
  "oncuttle-open": (event: CustomEvent) => void;
  "oncuttle-closed": (event: CustomEvent) => void;
}
interface MenuEvents extends OpenEvents {
  "oncuttle-select": (
    event: CustomEvent<{ readonly value: string; readonly checked?: boolean }>,
  ) => void;
}

interface OpenEvents extends Closing {
  "oncuttle-open": (event: CustomEvent) => void;
}
interface SheetEvents extends Closing<{ readonly reason: SheetCloseReason }> {
  "oncuttle-open": (event: CustomEvent) => void;
  "oncuttle-closed": (event: CustomEvent) => void;
}
interface SwipeEvents {
  "oncuttle-select": (event: CustomEvent<SwipeSelectDetail>) => void;
  "oncuttle-closed": (event: CustomEvent<SwipeSelectDetail>) => void;
}
interface PlayerEvents extends OpenEvents {
  "oncuttle-play": (event: CustomEvent) => void;
  "oncuttle-pause": (event: CustomEvent) => void;
  "oncuttle-time": (event: CustomEvent<PlayerTimeDetail>) => void;
  "oncuttle-period": (event: CustomEvent<PlayerPeriodDetail>) => void;
}
interface RibbonEvents {
  "oncuttle-tab": (event: CustomEvent<RibbonTabDetail>) => void;
  "oncuttle-layout": (event: CustomEvent<RibbonLayoutDetail>) => void;
}
interface RibbonGroupEvents extends OpenEvents {
  "oncuttle-more": (event: CustomEvent) => void;
}
interface TreeEvents extends Closing<TreeToggleDetail> {
  "oncuttle-open": (event: CustomEvent<TreeToggleDetail>) => void;
  "oncuttle-load": (event: CustomEvent<TreeLoadDetail>) => void;
}
/**
 * `input` and `change` are in small letters, because the `onChange` of React hides the `detail` in
 * `nativeEvent`. They are methods for TypeScript, so that an app can ask for its own type of rows,
 * such as `CustomEvent<DataTreeMoveDetail<Layer>>`.
 */
interface DataTreeEvents {
  oninput(event: CustomEvent<DataTreeChangeDetail>): void;
  onchange(event: CustomEvent<DataTreeChangeDetail>): void;
  "oncuttle-open"(event: CustomEvent<DataTreeToggleDetail>): void;
  "oncuttle-close"(event: CustomEvent<DataTreeToggleDetail>): void;
  "oncuttle-click"(event: CustomEvent<DataTreeClickDetail>): void;
  "oncuttle-load"(event: CustomEvent<DataTreeLoadDetail>): void;
  "oncuttle-page"(event: CustomEvent<DataTreePageDetail>): void;
  "oncuttle-move"(event: CustomEvent<DataTreeMoveDetail>): void;
  "oncuttle-select"(event: CustomEvent<DataTreeSelectDetail>): void;
}
interface ChartEvents {
  "oncuttle-click": (event: CustomEvent<ChartClickDetail>) => void;
}
interface DonutEvents {
  "oncuttle-click": (event: CustomEvent<DonutClickDetail>) => void;
}
interface GridEvents {
  "oncuttle-click": (event: CustomEvent<GridClickDetail>) => void;
  "oncuttle-dblclick": (event: CustomEvent<GridClickDetail>) => void;
  "oncuttle-export": (event: CustomEvent<GridExportDetail>) => void;
  "oncuttle-filter": (event: CustomEvent<GridFilterDetail>) => void;
  "oncuttle-load": (event: CustomEvent<GridLoadDetail>) => void;
  "oncuttle-page": (event: CustomEvent<GridPageDetail>) => void;
  "oncuttle-reorder": (event: CustomEvent<GridReorderDetail>) => void;
  "oncuttle-resize": (event: CustomEvent<GridResizeDetail>) => void;
  "oncuttle-sort": (event: CustomEvent<GridSortDetail>) => void;
  "oncuttle-state": (event: CustomEvent<GridStateDetail>) => void;
}
interface SearchEvents extends OpenEvents {
  "oncuttle-search": (event: CustomEvent<ComboboxSearchDetail>) => void;
}
interface FileEvents {
  "oncuttle-reject": (event: CustomEvent<FileRejectDetail>) => void;
}
interface ChipEvents {
  "oncuttle-remove": (event: CustomEvent) => void;
}

type FormName = "name" | "disabled" | "required" | "help" | "error";
type FieldName = FormName | "label" | "size" | "placeholder";
type TextName = FieldName | "value" | "readOnly" | "minLength" | "maxLength" | "autocomplete";
type ComboboxLabel =
  | "emptyLabel"
  | "loadingLabel"
  | "clearLabel"
  | "removeLabel"
  | "resultsLabel"
  | "addedLabel"
  | "removedLabel";
type PeriodName =
  | "end"
  | "endName"
  | "minDays"
  | "maxDays"
  | "startLabel"
  | "endLabel"
  | "chooseEndLabel"
  | "shortcutsLabel"
  | "orderError"
  | "lengthError";
type ColorName = "value" | "colorView" | "alpha" | "swatches" | "labels";
type MonthName = "previousLabel" | "nextLabel" | "yearLabel";
type PickerName = FieldName | "value" | "min" | "max" | "locale" | "openLabel" | "formatError";
type TimeName =
  | "timeView"
  | "minuteStep"
  | "listStep"
  | "hourLabel"
  | "minuteLabel"
  | "halfLabel"
  | "timeLabel"
  | "laterLabel"
  | "earlierLabel";
type ToggleName = FormName | "checked" | "value" | "size" | "intent";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "cuttle-accordion": Props<CuttleAccordion, "single">;
      "cuttle-accordion-item": Props<
        CuttleAccordionItem,
        "open" | "disabled" | "level",
        OpenEvents
      >;
      "cuttle-app-bar": Props<CuttleAppBar, "intent" | "size" | "sticky">;
      "cuttle-avatar": Props<CuttleAvatar, "src" | "name" | "size" | "shape" | "intent">;
      "cuttle-breadcrumb": Props<CuttleBreadcrumb, "label">;
      "cuttle-breadcrumb-item": Props<CuttleBreadcrumbItem, "href">;
      "cuttle-button-group": Props<CuttleButtonGroup, "label">;
      "cuttle-calendar": Props<
        CuttleCalendar,
        MonthName | "value" | "min" | "max" | "locale" | "label"
      >;
      "cuttle-chip": Props<
        CuttleChip,
        | "intent"
        | "variant"
        | "size"
        | "selectable"
        | "selected"
        | "removable"
        | "removeLabel"
        | "disabled",
        ChipEvents
      >;
      "cuttle-color-panel": Props<CuttleColorPanel, ColorName | "label">;
      "cuttle-color-picker": Props<
        CuttleColorPicker,
        FieldName | ColorName | "openLabel" | "formatError",
        OpenEvents
      >;
      "cuttle-combobox": Props<
        CuttleCombobox,
        | FieldName
        | "value"
        | "values"
        | "multiple"
        | "clearable"
        | "filter"
        | "loading"
        | ComboboxLabel,
        SearchEvents
      >;
      "cuttle-date-picker": Props<CuttleDatePicker, PickerName | MonthName, OpenEvents>;
      "cuttle-date-range-picker": Props<
        CuttleDateRangePicker,
        PickerName | MonthName | PeriodName,
        OpenEvents
      >;
      "cuttle-date-shortcut": Props<CuttleDateShortcut, "value" | "end">;
      "cuttle-date-time-picker": Props<
        CuttleDateTimePicker,
        | PickerName
        | MonthName
        | TimeName
        | "seconds"
        | "secondStep"
        | "secondLabel"
        | "dayLabel"
        | "nowLabel"
        | "doneLabel",
        OpenEvents
      >;
      "cuttle-carousel": Props<
        CuttleCarousel,
        "index" | "several" | "label" | "previousLabel" | "nextLabel"
      >;
      "cuttle-carousel-item": Props<CuttleCarouselItem, "label">;
      "cuttle-refresh": Props<
        CuttleRefresh,
        "loading" | "disabled" | "mouse" | "label" | "loadingLabel" | "updatedLabel",
        { "oncuttle-refresh": (event: CustomEvent) => void }
      >;
      "cuttle-sheet": Props<
        CuttleSheet,
        "open" | "stops" | "height" | "closable" | "label" | "handleLabel" | "closeLabel",
        SheetEvents
      >;
      "cuttle-swipe": Props<
        CuttleSwipe,
        "disabled" | "mouse" | "ownMenu" | "moreLabel",
        SwipeEvents
      >;
      "cuttle-swipe-action": Props<
        CuttleSwipeAction,
        "value" | "intent" | "disabled" | "fullSwipe" | "removes",
        Pick<SwipeEvents, "oncuttle-select">
      >;
      "cuttle-divider": Props<CuttleDivider, "orientation">;
      "cuttle-drawer": Props<
        CuttleDrawer,
        "open" | "side" | "nonModal" | "closable" | "closeLabel" | "label",
        DialogEvents
      >;
      "cuttle-file-field": Props<
        CuttleFileField,
        FieldName | "multiple" | "accept" | "browseLabel" | "files",
        FileEvents
      >;
      "cuttle-list": Props<CuttleList, "label">;
      "cuttle-list-item": Props<CuttleListItem, "href" | "interactive" | "selected" | "disabled">;
      "cuttle-nav": Props<CuttleNav, "label">;
      "cuttle-nav-group": Props<CuttleNavGroup, "label" | "collapsible" | "open", OpenEvents>;
      "cuttle-nav-item": Props<CuttleNavItem, "href" | "current" | "disabled">;
      "cuttle-pagination": Props<
        CuttlePagination,
        | "page"
        | "pages"
        | "around"
        | "size"
        | "intent"
        | "disabled"
        | "label"
        | "pageLabel"
        | "previousLabel"
        | "nextLabel"
      >;
      "cuttle-player": Props<
        CuttlePlayer,
        | "min"
        | "max"
        | "start"
        | "end"
        | "time"
        | "speed"
        | "speeds"
        | "step"
        | "span"
        | "spans"
        | "waiting"
        | "loop"
        | "open"
        | "size"
        | "bars"
        | "marks"
        | "timeZone"
        | "locale"
        | "label"
        | "labels",
        PlayerEvents
      >;
      "cuttle-popover": Props<CuttlePopover, "open" | "side" | "align" | "label", OpenEvents>;
      "cuttle-ribbon": Props<
        CuttleRibbon,
        "label" | "value" | "layout" | "titleAbove" | "labels",
        RibbonEvents
      >;
      "cuttle-ribbon-tab": Props<CuttleRibbonTab, "value" | "label" | "context" | "disabled">;
      "cuttle-ribbon-group": Props<
        CuttleRibbonGroup,
        "label" | "keep" | "moreLabel",
        RibbonGroupEvents
      >;
      "cuttle-ribbon-item": Props<
        CuttleRibbonItem,
        "large" | "active" | "disabled" | "description"
      >;
      "cuttle-skeleton": Props<CuttleSkeleton, "shape">;
      "cuttle-chart": Props<
        CuttleChart,
        | "label"
        | "shape"
        | "x"
        | "xType"
        | "xLabel"
        | "stacked"
        | "horizontal"
        | "smooth"
        | "names"
        | "patterns"
        | "table"
        | "locale"
        | "timeZone"
        | "rows"
        | "series"
        | "targets"
        | "hiddenSeries"
        | "format"
        | "xFormat"
        | "from"
        | "time"
        | "labels",
        ChartEvents
      >;
      "cuttle-donut": Props<
        CuttleDonut,
        "label" | "shape" | "otherBelow" | "patterns" | "locale" | "segments" | "format" | "labels",
        DonutEvents
      >;
      "cuttle-meter": Props<
        CuttleMeter,
        | "label"
        | "shape"
        | "value"
        | "min"
        | "max"
        | "shows"
        | "unit"
        | "intent"
        | "size"
        | "patterns"
        | "locale"
        | "limits"
        | "segments"
        | "format"
        | "labels"
      >;
      "cuttle-sparkline": Props<
        CuttleSparkline,
        "shape" | "values" | "label" | "locale" | "format" | "labels"
      >;
      "cuttle-slider": Props<
        CuttleSlider,
        | FormName
        | "label"
        | "value"
        | "end"
        | "min"
        | "max"
        | "step"
        | "unit"
        | "showValue"
        | "startLabel"
        | "endLabel"
        | "size"
        | "intent"
      >;
      "cuttle-grid-header": Props<CuttleGridHeader, "header">;
      "cuttle-data-grid": Props<
        CuttleDataGrid,
        | "label"
        | "size"
        | "borders"
        | "striped"
        | "locale"
        | "rowKey"
        | "timeZone"
        | "emptyLabel"
        | "yesLabel"
        | "noLabel"
        | "rows"
        | "schema"
        | "uiSchema"
        | "columnOrder"
        | "formatters"
        | "cellWidgets"
        | "headerWidgets"
        | "defaultCell"
        | "defaultHeader"
        | "choose"
        | "chooseLabel"
        | "chooseAllLabel"
        | "ascendingLabel"
        | "descendingLabel"
        | "unsortedLabel"
        | "sortTypes"
        | "noMatchesLabel"
        | "countLabel"
        | "filterLabel"
        | "filteredLabel"
        | "filterTypes"
        | "filterChips"
        | "server"
        | "total"
        | "loading"
        | "error"
        | "loadingLabel"
        | "retryLabel"
        | "rowsLabel"
        | "choosePageLabel"
        | "labels"
        | "toolbar"
        | "toolbarWidgets"
        | "pageSizes"
        | "page"
        | "filterMenus"
        | "createFilter"
        | "sortRows"
        | "collation"
        | "state"
        | "values",
        GridEvents
      >;
      "cuttle-tab-bar": Props<CuttleTabBar, "label">;
      "cuttle-tab-bar-item": Props<CuttleTabBarItem, "href" | "current" | "disabled">;
      "cuttle-table": Props<CuttleTable, "size" | "borders" | "striped" | "hover" | "label">;
      "cuttle-time-picker": Props<CuttleTimePicker, PickerName | TimeName, OpenEvents>;
      "cuttle-tree": Props<
        CuttleTree,
        | "label"
        | "value"
        | "values"
        | "size"
        | "guides"
        | "multiple"
        | "independent"
        | "endsOnly"
        | "loadingLabel"
        | "loadedLabel"
        | "retryLabel",
        TreeEvents
      >;
      "cuttle-data-tree": Props<
        CuttleDataTree,
        | "label"
        | "value"
        | "size"
        | "guides"
        | "multiple"
        | "independent"
        | "endsOnly"
        | "checked"
        | "unchecked"
        | "movable"
        | "canMove"
        | "menuItems"
        | "pageSize"
        | "total"
        | "locale"
        | "labels"
        | "data"
        | "openRows"
        | "rowWidgets"
        | "editWidgets"
        | "renderRow"
        | "elements",
        DataTreeEvents
      >;
      "cuttle-tree-item": Props<
        CuttleTreeItem,
        "value" | "open" | "disabled" | "lazy" | "error"
      > & {
        selected?: boolean;
      };
      "cuttle-toggle": Props<CuttleToggle, "value" | "disabled"> & { selected?: boolean };
      "cuttle-toggle-group": Props<
        CuttleToggleGroup,
        FormName | "label" | "value" | "values" | "size" | "multiple"
      >;
      "cuttle-alert": Props<CuttleAlert, "intent" | "closable" | "closeLabel", Closing>;
      "cuttle-badge": Props<CuttleBadge, "intent" | "variant" | "size">;
      "cuttle-button": Props<
        CuttleButton,
        | "intent"
        | "variant"
        | "size"
        | "type"
        | "active"
        | "disabled"
        | "iconOnly"
        | "name"
        | "value"
      >;
      "cuttle-card": Props<CuttleCard>;
      "cuttle-checkbox": Props<CuttleCheckbox, ToggleName | "indeterminate">;
      "cuttle-dialog": Props<
        CuttleDialog,
        "open" | "closable" | "closeLabel" | "label",
        DialogEvents
      >;
      "cuttle-menu": Props<
        CuttleMenu,
        | "open"
        | "align"
        | "label"
        | "backLabel"
        | "submenuOn"
        | "submenus"
        | "fromBottom"
        | "cancelLabel"
        | "holdFor",
        MenuEvents
      >;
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
      "cuttle-select": Props<CuttleSelect, FieldName | "value" | "values" | "multiple", OpenEvents>;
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
      "cuttle-toolbar": Props<CuttleToolbar, "side" | "size" | "label">;
      "cuttle-tooltip": Props<CuttleTooltip, "content" | "side" | "delay">;
    }
  }
}
