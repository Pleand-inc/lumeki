import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

export interface Asked {
  page: Page;
  scope: Row;
  anchor?: Row;
}

export type Test = (row: Row, asked: Asked) => boolean;
