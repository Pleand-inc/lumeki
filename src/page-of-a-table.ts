import { StateOfTheRows } from "lumeki/src/forms/state";
import {
  named,
  numberIn,
  type PlaceOfAText,
  type Row,
} from "lumeki/src/numbers";
import { attributesIn, kinds, Page } from "lumeki/src/page";
import { textOfItsOwn } from "lumeki/src/words";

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

export class PageOfATable extends Page {
  readonly fields = new StateOfTheRows();
  readonly document = rowOfTheDocument;
  readonly isInQuirksMode;
  readonly #numbers: Uint32Array;
  readonly #text: string;
  readonly #texts: (string | undefined)[];
  readonly #placeOfTheAttributes;
  readonly #placeOfThePlaces;

  constructor(numbers: Uint32Array) {
    super();
    this.isInQuirksMode = numbers[heading.quirks] === 1;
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

  get everyRow() {
    return Array.from({ length: this.#numbers[heading.rows] - 1 }, (_, index) =>
      named("row", index + 1),
    );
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
    const text = textOfItsOwn(this.#text.slice(start, start + length));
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

  characterDataOf(row: Row) {
    return this.#textIn(row, columns.content);
  }

  wordsOfTheAttributes(element: Row) {
    const first =
      this.#placeOfTheAttributes + this.#read(element, columns.content);
    return Array.from(
      { length: this.#read(element, columns.count) * 2 },
      (_, index) =>
        this.#textAt(named("place of a text", this.#numbers[first + index])),
    );
  }

  attributesOf(element: Row) {
    return attributesIn(this.wordsOfTheAttributes(element));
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

  isWithoutItsNamespace() {
    return false;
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
      let parent = this.#rowIn(child, columns.parent);
      parent !== undefined && parent !== row;
      parent = this.#rowIn(child, columns.parent)
    )
      child = parent;
    return child;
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
      if (this.templateOf(fragment) === row) return fragment;
    }
    return undefined;
  }

  templateOf(row: Row) {
    return this.kindOf(row) === "fragment"
      ? this.#rowIn(row, columns.content)
      : undefined;
  }

  isInside(row: Row, around: Row) {
    return this.isBefore(around, row) && !this.#isPast(row, around);
  }

  #isPast(row: Row, around: Row) {
    return numberIn(row) >= this.#read(around, columns.end);
  }

  isBefore(row: Row, other: Row) {
    return numberIn(row) < numberIn(other);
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
}
