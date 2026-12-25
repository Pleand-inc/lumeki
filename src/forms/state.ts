import type { LinkedNodeOf } from "lumeki/src/linked-node";
import type { Row } from "lumeki/src/numbers";

interface States<State> {
  get: (row: Row) => State | undefined;
  has: (row: Row) => boolean;
  set: (row: Row, state: State) => unknown;
}

export interface StateOfTheFields {
  values: States<string>;
  checked: States<boolean>;
  selected: States<boolean>;
}

function moved<State>(states: Map<Row, State>, linkedNodeOf: LinkedNodeOf) {
  return new WeakMap<Row, State>(
    Array.from(states, ([row, state]) => [linkedNodeOf(row), state]),
  );
}

export class StateOfTheRows implements StateOfTheFields {
  readonly values = new Map<Row, string>();
  readonly checked = new Map<Row, boolean>();
  readonly selected = new Map<Row, boolean>();

  movedTo(linkedNodeOf: LinkedNodeOf) {
    return {
      values: moved(this.values, linkedNodeOf),
      checked: moved(this.checked, linkedNodeOf),
      selected: moved(this.selected, linkedNodeOf),
    } satisfies StateOfTheFields;
  }
}
