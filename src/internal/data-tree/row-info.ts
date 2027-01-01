/** What a row that the app draws gets next to its data, to show it and to change it. */
import type { CheckState } from "../tree/checked.js";

/** The state of a row of a data tree, and functions to change it. */
export interface DataTreeRowInfo {
  /** `mixed` is half checked. Without a checkbox it is `undefined`. */
  readonly checked: CheckState | undefined;
  /** Whether it is the one choice, without `multiple`. */
  readonly isChosen: boolean;
  readonly isDisabled: boolean;
  /** Whether what is in it shows. */
  readonly isOpen: boolean;
  /** Whether there is something in it: rows, or a form. */
  readonly canOpen: boolean;
  /** How many rows are around it. */
  readonly level: number;
  /** Its place in its parent, from 0. */
  readonly index: number;
  /** How many rows its parent has. */
  readonly count: number;
  /** The language of the tree, such as `en`. */
  readonly language: string;
  /** Checks or chooses it, as the checkbox and Space do. */
  readonly choose: () => void;
  /** Opens or closes it, as the arrow does. */
  readonly toggle: () => void;
}

/** Whether both say the same. The functions always do the same for one row. */
export const isSameInfo = (one: DataTreeRowInfo, other: DataTreeRowInfo): boolean =>
  Object.entries(one).every(
    ([name, value]) => typeof value === "function" || value === Reflect.get(other, name),
  );
