/** The types of the data tree for an app with more in its rows than we know of, also in React. */
import type { JSX } from "react";
import { expectTypeOf, it } from "vitest";

import type {
  CanMove,
  CuttleDataTree,
  DataTreeChangeDetail,
  DataTreeClickDetail,
  DataTreeLoadDetail,
  DataTreeMoveDetail,
  DataTreePageDetail,
  DataTreeRow,
  DataTreeRowInfo,
  DataTreeSelectDetail,
  DataTreeToggleDetail,
  MenuItems,
  RenderRow,
} from "../src/data-tree.js";
import type * as _types from "../src/react.js";

interface Layer extends DataTreeRow {
  readonly color: string;
  readonly children?: readonly Layer[];
}
type ReactTree = JSX.IntrinsicElements["cuttle-data-tree"];

it("takes functions for the rows of an app", () => {
  type Draw = (row: Layer, info: DataTreeRowInfo) => string;
  expectTypeOf<Draw>().toExtend<RenderRow>();
  expectTypeOf<Draw>().toExtend<NonNullable<CuttleDataTree["renderRow"]>>();
  expectTypeOf<(row: Layer, into: Layer | undefined) => boolean>().toExtend<CanMove>();
  expectTypeOf<(row: Layer) => readonly Element[]>().toExtend<MenuItems>();
  expectTypeOf<Parameters<RenderRow<Layer>>[0]>().toEqualTypeOf<Layer>();
  expectTypeOf<Parameters<CanMove<Layer>>[1]>().toEqualTypeOf<Layer | undefined>();
  expectTypeOf<Parameters<MenuItems<Layer>>[0]>().toEqualTypeOf<Layer>();
  // What is not a row at all is still wrong.
  expectTypeOf<(row: number) => string>().not.toExtend<RenderRow>();
  expectTypeOf<(row: Layer) => number>().not.toExtend<RenderRow>();
});

it("has the rows of an app in what an event says", () => {
  expectTypeOf<DataTreeMoveDetail<Layer>["items"][number]["row"]>().toEqualTypeOf<Layer>();
  expectTypeOf<DataTreeMoveDetail<Layer>["parents"]>().toEqualTypeOf<readonly Layer[]>();
  expectTypeOf<DataTreeMoveDetail<Layer>["before"]>().toEqualTypeOf<Layer | undefined>();
  expectTypeOf<DataTreeMoveDetail<Layer>["changes"][number]["row"]>().toEqualTypeOf<Layer>();
  expectTypeOf<DataTreeChangeDetail<Layer>["row"]>().toEqualTypeOf<Layer>();
  expectTypeOf<DataTreeChangeDetail<Layer>["changes"][number]["row"]>().toEqualTypeOf<Layer>();
  expectTypeOf<DataTreeClickDetail<Layer>["row"]>().toEqualTypeOf<Layer>();
  expectTypeOf<DataTreeToggleDetail<Layer>["parents"]>().toEqualTypeOf<readonly Layer[]>();
  expectTypeOf<DataTreeSelectDetail<Layer>["row"]>().toEqualTypeOf<Layer>();
  expectTypeOf<DataTreePageDetail<Layer>["row"]>().toEqualTypeOf<Layer | undefined>();
  expectTypeOf<DataTreeLoadDetail<Layer>["parents"]>().toEqualTypeOf<readonly Layer[]>();
  // Without it, they say what we know of a row.
  expectTypeOf<DataTreeMoveDetail["before"]>().toEqualTypeOf<DataTreeRow | undefined>();
});

it("takes both in React", () => {
  type On<Detail> = (event: CustomEvent<Detail>) => void;
  expectTypeOf<On<DataTreeMoveDetail<Layer>>>().toExtend<ReactTree["oncuttle-move"]>();
  expectTypeOf<On<DataTreeClickDetail<Layer>>>().toExtend<ReactTree["oncuttle-click"]>();
  expectTypeOf<On<DataTreeChangeDetail<Layer>>>().toExtend<ReactTree["onchange"]>();
  expectTypeOf<On<DataTreeChangeDetail<Layer>>>().toExtend<ReactTree["oninput"]>();
  expectTypeOf<On<DataTreeToggleDetail<Layer>>>().toExtend<ReactTree["oncuttle-open"]>();
  expectTypeOf<On<DataTreeToggleDetail<Layer>>>().toExtend<ReactTree["oncuttle-close"]>();
  expectTypeOf<On<DataTreeLoadDetail<Layer>>>().toExtend<ReactTree["oncuttle-load"]>();
  expectTypeOf<On<DataTreePageDetail<Layer>>>().toExtend<ReactTree["oncuttle-page"]>();
  expectTypeOf<On<DataTreeSelectDetail<Layer>>>().toExtend<ReactTree["oncuttle-select"]>();
  expectTypeOf<readonly Layer[]>().toExtend<ReactTree["data"]>();
  expectTypeOf<RenderRow<Layer>>().toExtend<ReactTree["renderRow"]>();
  // That of another event is still wrong.
  expectTypeOf<On<{ readonly time: number }>>().not.toExtend<ReactTree["oncuttle-move"]>();
});
