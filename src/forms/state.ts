import { linkedIn } from "lumeki/src/linked-node";
import type { Row } from "lumeki/src/numbers";

export interface Held<State> {
  state: State;
  isWritten: boolean;
}

interface States<State> {
  get: (row: Row) => Held<State> | undefined;
  set: (row: Row, held: Held<State>) => unknown;
}

export interface StateOfTheFields {
  values: States<string>;
  checked: States<boolean>;
  selected: States<boolean>;
}

export class StateOfTheRows implements StateOfTheFields {
  readonly values = new Map<Row, Held<string>>();
  readonly checked = new Map<Row, Held<boolean>>();
  readonly selected = new Map<Row, Held<boolean>>();
}

export interface StateOfAField {
  values: Held<string> | undefined;
  checked: Held<boolean> | undefined;
  selected: Held<boolean> | undefined;
}

class StatesOnTheNodes<Kind extends keyof StateOfAField> {
  readonly #kind: Kind;

  constructor(kind: Kind) {
    this.#kind = kind;
  }

  get(row: Row) {
    return linkedIn(row).field?.[this.#kind];
  }

  set(row: Row, held: StateOfAField[Kind]) {
    const node = linkedIn(row);
    node.field ??= {
      values: undefined,
      checked: undefined,
      selected: undefined,
    };
    node.field[this.#kind] = held;
  }
}

export class StateOfTheNodes implements StateOfTheFields {
  readonly values = new StatesOnTheNodes("values");
  readonly checked = new StatesOnTheNodes("checked");
  readonly selected = new StatesOnTheNodes("selected");
  hasAnInputThatNamedAForm = false;
}
