import { StateOfTheFields } from "lumeki/src/forms/state";
import {
  named,
  numberIn,
  type PlaceOfAText,
  type Row,
} from "lumeki/src/numbers";

const kinds = [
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

const heading = {
  rows: 0,
  attributes: 1,
  places: 2,
  bytes: 3,
  quirks: 4,
} as const;

const numbersOfTheHeading = 5;

const columns = {
  kind: 0,
  name: 1,
  parent: 2,
  previous: 3,
  next: 4,
  end: 5,
  content: 6,
  count: 7,
} as const;

type Column = (typeof columns)[keyof typeof columns];

const columnsOfARow = 8;

const rowOfTheDocument = named("row", 1);

const decoder = new TextDecoder("utf-8", { ignoreBOM: true });

const firstKindOfAnElement = kinds.indexOf("html");

export class Page {
  readonly fields = new StateOfTheFields();
  readonly #numbers: Uint32Array;
  readonly #text: string;
  readonly #texts: (string | undefined)[];
  readonly #placeOfTheAttributes;
  readonly #placeOfThePlaces;

  constructor(numbers: Uint32Array) {
    this.#placeOfTheAttributes =
      numbersOfTheHeading + numbers[heading.rows] * columnsOfARow;
    this.#placeOfThePlaces =
      this.#placeOfTheAttributes + numbers[heading.attributes];
    const placeOfTheBytes = this.#placeOfThePlaces + numbers[heading.places];
    this.#numbers = numbers.slice(0, placeOfTheBytes);
    this.#text = decoder.decode(
      new Uint8Array(
        numbers.buffer,
        numbers.byteOffset + placeOfTheBytes * numbers.BYTES_PER_ELEMENT,
        numbers[heading.bytes],
      ),
    );
    this.#texts = Array.from({ length: numbers[heading.places] / 2 });
  }

  get document() {
    return rowOfTheDocument;
  }

  get isInQuirksMode() {
    return this.#numbers[heading.quirks] === 1;
  }

  #read(row: Row, column: Column) {
    return this.#numbers[
      numbersOfTheHeading + numberIn(row) * columnsOfARow + column
    ];
  }

  #rowIn(row: Row, column: Column) {
    const found = this.#read(row, column);
    return found === 0 ? undefined : named("row", found);
  }

  #textAt(place: PlaceOfAText) {
    const id = numberIn(place);
    const known = this.#texts[id];
    if (known !== undefined) return known;
    const start = this.#numbers[this.#placeOfThePlaces + id * 2];
    const length = this.#numbers[this.#placeOfThePlaces + id * 2 + 1];
    const text = this.#text.slice(start, start + length);
    this.#texts[id] = text;
    return text;
  }

  #textIn(row: Row, column: Column) {
    return this.#textAt(named("place of a text", this.#read(row, column)));
  }

  kindOf(row: Row) {
    return kinds[this.#read(row, columns.kind)];
  }

  isElement(row: Row) {
    return this.#read(row, columns.kind) >= firstKindOfAnElement;
  }

  nameOf(row: Row) {
    return this.#textIn(row, columns.name);
  }

  publicIdOf(doctype: Row) {
    return this.#textIn(doctype, columns.content);
  }

  systemIdOf(doctype: Row) {
    return this.#textIn(doctype, columns.count);
  }

  parentOf(row: Row) {
    return this.#rowIn(row, columns.parent);
  }

  previousOf(row: Row) {
    return this.#rowIn(row, columns.previous);
  }

  nextOf(row: Row) {
    return this.#rowIn(row, columns.next);
  }

  firstChildOf(row: Row) {
    const first = numberIn(row) + 1;
    return first < this.#read(row, columns.end)
      ? named("row", first)
      : undefined;
  }

  lastChildOf(row: Row) {
    const last = this.#read(row, columns.end) - 1;
    if (last === numberIn(row)) return undefined;
    let child = named("row", last);
    for (
      let parent = this.parentOf(child);
      parent !== undefined && parent !== row;
      parent = this.parentOf(child)
    )
      child = parent;
    return child;
  }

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

  isInside(row: Row, around: Row) {
    return row > around && numberIn(row) < this.#read(around, columns.end);
  }

  rowsInside(around: Row, isWanted: (row: Row) => boolean) {
    const end = this.#read(around, columns.end);
    const found = new Array<Row>();
    for (let at = numberIn(around) + 1; at < end; at += 1) {
      const row = named("row", at);
      if (isWanted(row)) found.push(row);
    }
    return found;
  }

  firstRowInside(around: Row, isWanted: (row: Row) => boolean) {
    const end = this.#read(around, columns.end);
    for (let at = numberIn(around) + 1; at < end; at += 1) {
      const row = named("row", at);
      if (isWanted(row)) return row;
    }
    return undefined;
  }

  contentOf(row: Row) {
    if (this.kindOf(row) !== "html" || this.nameOf(row) !== "template")
      return undefined;
    const rows = this.#numbers[heading.rows];
    for (
      let root = this.#read(rowOfTheDocument, columns.end);
      root < rows;
      root = this.#read(named("row", root), columns.end)
    ) {
      const fragment = named("row", root);
      if (this.#rowIn(fragment, columns.content) === row) return fragment;
    }
    return undefined;
  }

  characterDataOf(row: Row) {
    return this.#textIn(row, columns.content);
  }

  textInside(around: Row) {
    return this.rowsInside(around, (row) => this.kindOf(row) === "text")
      .map((row) => this.characterDataOf(row))
      .join("");
  }

  attributesOf(element: Row) {
    const first =
      this.#placeOfTheAttributes + this.#read(element, columns.content);
    return Array.from(
      { length: this.#read(element, columns.count) },
      (_, index) => ({
        name: this.#textAt(
          named("place of a text", this.#numbers[first + index * 2]),
        ),
        value: this.#textAt(
          named("place of a text", this.#numbers[first + index * 2 + 1]),
        ),
      }),
    );
  }

  attributeOf(element: Row, name: string) {
    const first =
      this.#placeOfTheAttributes + this.#read(element, columns.content);
    const end = first + this.#read(element, columns.count) * 2;
    for (let at = first; at < end; at += 2)
      if (this.#textAt(named("place of a text", this.#numbers[at])) === name)
        return this.#textAt(named("place of a text", this.#numbers[at + 1]));
    return undefined;
  }
}
