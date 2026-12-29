import type { StateOfTheFields } from "lumeki/src/forms/state";
import type { Row } from "lumeki/src/numbers";

export const kinds = [
  "nothing",
  "document",
  "doctype",
  "fragment",
  "text",
  "comment",
  "html",
  "svg",
  "mathml",
] as const;

export type KindOfARow = (typeof kinds)[number];

export interface Attribute {
  name: string;
  value: string;
}

export function attributesIn(words: readonly string[]) {
  return Array.from(
    { length: words.length / 2 },
    (_, index) =>
      ({
        name: words[index * 2],
        value: words[index * 2 + 1],
      }) satisfies Attribute,
  );
}

export abstract class Page {
  abstract readonly fields: StateOfTheFields;
  abstract readonly document: Row;
  abstract readonly isInQuirksMode: boolean;

  abstract kindOf(row: Row): KindOfARow;
  abstract isElement(row: Row): boolean;
  abstract nameOf(row: Row): string;
  abstract publicIdOf(doctype: Row): string;
  abstract systemIdOf(doctype: Row): string;
  abstract characterDataOf(row: Row): string;
  abstract attributesOf(element: Row): Attribute[];
  abstract attributeOf(element: Row, name: string): string | undefined;
  abstract isWithoutItsNamespace(element: Row, attribute: string): boolean;

  abstract parentOf(row: Row): Row | undefined;
  abstract previousOf(row: Row): Row | undefined;
  abstract nextOf(row: Row): Row | undefined;
  abstract firstChildOf(row: Row): Row | undefined;
  abstract lastChildOf(row: Row): Row | undefined;
  abstract contentOf(row: Row): Row | undefined;
  abstract templateOf(row: Row): Row | undefined;

  abstract isInside(row: Row, around: Row): boolean;
  abstract isBefore(row: Row, other: Row): boolean;
  abstract rowsInside(around: Row, isWanted: (row: Row) => boolean): Row[];
  abstract firstRowInside(
    around: Row,
    isWanted: (row: Row) => boolean,
  ): Row | undefined;

  childrenOf(row: Row) {
    const children = new Array<Row>();
    for (
      let child = this.firstChildOf(row);
      child !== undefined;
      child = this.nextOf(child)
    )
      children.push(child);
    return children;
  }

  elementsFrom(element: Row) {
    const elements = [element];
    for (
      let parent = this.parentOf(element);
      parent !== undefined && this.isElement(parent);
      parent = this.parentOf(parent)
    )
      elements.push(parent);
    return elements;
  }

  textInside(around: Row) {
    return this.rowsInside(around, (row) => this.kindOf(row) === "text")
      .map((row) => this.characterDataOf(row))
      .join("");
  }
}
