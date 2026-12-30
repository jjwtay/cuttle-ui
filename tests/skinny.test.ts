/** The types of the sizes that a page can set. */
import { expectTypeOf, it } from "vitest";
import type { BarSize, CuttleAppBar } from "../src/app-bar.js";
import type { ButtonSize, CuttleButton } from "../src/button.js";
import type { CuttleToggleGroup } from "../src/toggle-group.js";

it("has an extra small size for what is pressed, and two sizes for a bar", () => {
  expectTypeOf<ButtonSize>().toEqualTypeOf<"extra-small" | "small" | "medium" | "large">();
  expectTypeOf<CuttleButton["size"]>().toEqualTypeOf<ButtonSize>();
  expectTypeOf<CuttleToggleGroup["size"]>().toEqualTypeOf<ButtonSize>();
  expectTypeOf<BarSize>().toEqualTypeOf<"small" | "medium">();
  expectTypeOf<CuttleAppBar["size"]>().toEqualTypeOf<BarSize>();
});
