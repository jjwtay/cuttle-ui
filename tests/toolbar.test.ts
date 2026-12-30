/** The types of the toolbar. */
import { expectTypeOf, it } from "vitest";
import type { BarSize, CuttleToolbar, ToolbarSide } from "../src/toolbar.js";

it("has a side, a size and a label", () => {
  expectTypeOf<ToolbarSide>().toEqualTypeOf<"start" | "end" | "top" | "bottom">();
  expectTypeOf<CuttleToolbar["side"]>().toEqualTypeOf<ToolbarSide>();
  expectTypeOf<CuttleToolbar["size"]>().toEqualTypeOf<BarSize>();
  expectTypeOf<CuttleToolbar["label"]>().toEqualTypeOf<string>();
});
