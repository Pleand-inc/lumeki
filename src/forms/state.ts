import type { Row } from "lumeki/src/numbers";

export class StateOfTheFields {
  readonly values = new Map<Row, string>();
  readonly checked = new Map<Row, boolean>();
  readonly selected = new Map<Row, boolean>();
}
