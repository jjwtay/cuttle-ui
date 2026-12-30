/** Loads what the data grid loads when it is first used. */

/** On a busy computer that takes longer than a test waits. */
export const loadGridParts = async (): Promise<void> => {
  await Promise.all([
    import("../src/internal/data-grid/filter-menu.js"),
    import("../src/internal/data-grid/toolbar.js"),
    import("../src/internal/data-grid/columns-menu.js"),
    import("../src/internal/data-grid/export-menu.js"),
    import("../src/internal/data-grid/pages-bar.js"),
    import("../src/date-picker.js"),
    import("../src/combobox.js"),
    import("../src/select.js"),
    import("../src/text-field.js"),
    import("../src/checkbox.js"),
    import("../src/radio-group.js"),
  ]);
};
